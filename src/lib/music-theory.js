import { Note, Interval } from 'tonal';
import { NOTES, CTYPES, VOICINGS, SCALES, CHORD_RECOMMENDED_SCALES, ni, noteAt, displayNote, FLAT_TO_SHARP, SHARP_TO_FLAT_NICE } from './constants.js';

export function parseChord(name) {
    if (!name) return null;
    const m = name.match(/^([A-G][#b]?)(.*)/);
    if (!m) return null;
    let rawRoot = m[1];
    let root = rawRoot;
    if (FLAT_TO_SHARP[root]) root = FLAT_TO_SHARP[root];
    const raw = m[2] || 'maj7';
    const typeMap = {
        '': 'maj7', 'maj7': 'maj7', 'm7': 'm7', '7': '7', 'm7b5': 'm7b5',
        'dim7': 'dim7', 'maj7#11': 'maj7#11', 'm9': 'm9', '9': '9',
        '7b9': '7b9', '7#9': '7#9', '7alt': '7alt', '13': '13', 'mMaj7': 'mMaj7'
    };
    return { root, rawRoot, type: typeMap[raw] || raw };
}

export function formatCh(name) {
    return name
        .replace('b5', '♭5').replace('b9', '♭9').replace('#9', '♯9').replace('#11', '♯11')
        .replace(/([A-G])b/g, (m, n) => n + '♭')
        .replace(/([A-G])#/g, (m, n) => n + '♯');
}

export function transposeChord(chordStr, semitones, preferSharps = false) {
    const p = parseChord(chordStr);
    if (!p) return chordStr;
    const iv = Interval.fromSemitones(((semitones % 12) + 12) % 12);
    let transposed = Note.simplify(Note.transpose(p.rawRoot, iv));
    const chroma = Note.chroma(transposed);
    if (chroma !== undefined) {
        const rawNote = NOTES[chroma];
        transposed = preferSharps ? rawNote : (
            { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' }[rawNote] || rawNote
        );
    }
    const suffix = chordStr.slice(p.rawRoot.length);
    return transposed + suffix;
}

export function getTransposeDelta(fromKey, toKey) {
    const fi = ni(fromKey);
    const ti = ni(toKey);
    if (fi < 0 || ti < 0) return 0;
    return (ti - fi + 12) % 12;
}

export function isSharpKey(key) {
    return ['G', 'D', 'A', 'E', 'B', 'F#', 'C#'].includes(key);
}

/**
 * 統一計算 Voicing 在 2 八度鍵盤 (0..23, 對應 C3..B4) 的音高與發聲位置
 */
export function resolveVoicing(voicing, root, ct) {
    if (!voicing || !root || !ct) return null;
    const rootIdx = ni(root);
    if (rootIdx < 0) return null;

    const built = voicing.build(root, ct);
    const rawAbs = built.notes.map(n => n.semi + rootIdx);

    // 嘗試平移八度讓所有音盡量落在 0..23 內，並靠近舒適左手中央 (中心點 ~ 10..14)
    let bestShift = 0;
    let bestScore = Infinity;
    for (const shift of [-24, -12, 0, 12]) {
        const shifted = rawAbs.map(s => s + shift);
        const minS = Math.min(...shifted);
        const maxS = Math.max(...shifted);
        if (minS >= 0 && maxS <= 23) {
            const center = (minS + maxS) / 2;
            const score = Math.abs(center - 11);
            if (score < bestScore) {
                bestScore = score;
                bestShift = shift;
            }
        }
    }

    // 若沒有完全在 0..23 內的平移（極罕見大跨度），至少確保最低音 >= 0
    if (bestScore === Infinity) {
        const minRaw = Math.min(...rawAbs);
        const maxRaw = Math.max(...rawAbs);
        if (maxRaw > 23) bestShift = -12;
        if (minRaw + bestShift < 0) bestShift = 0;
    }

    const displayNotes = built.notes.map((n) => {
        const keyboardSemi = n.semi + rootIdx + bestShift;
        return {
            ...n,
            absSemi: n.semi + rootIdx,
            semi: keyboardSemi,
            pitchClass: (n.semi + rootIdx) % 12,
            role: n.role === 'Root' ? 'R' : n.role,
            isBass: n.role === 'Root',
            is3th: n.role === '3rd',
            is7th: n.role === '7th'
        };
    });

    return {
        displayNotes,
        // 統一以 C3 為基準 (baseOctave=3) 的半音偏移，確保鍵盤圖示與聽覺完全一致
        c3Offsets: displayNotes.map(n => n.semi),
        tip: built.tip
    };
}

/**
 * 尋找前一個和弦到目前和弦最佳聲部導引 (Voice Leading) 的 Voicing 索引
 * @param {Array} prevDisplayNotes - 前一個和弦的 displayNotes
 * @param {string} chordStr - 目標和弦字串
 * @param {Array} availableVoicings - 可用的 Voicings 清單
 * @param {Object} [options] - 額外選項，避免跨層級跳動
 * @param {number} [options.prevNoteCount] - 前一個 Voicing 的音數
 * @param {boolean} [options.prevHasRoot] - 前一個 Voicing 是否包含根音
 */
export function findBestVoicingIndex(prevDisplayNotes, chordStr, availableVoicings, options = {}) {
    if (!availableVoicings || availableVoicings.length === 0) return 0;
    const p = parseChord(chordStr);
    const ct = p ? CTYPES[p.type] : null;
    if (!p || !ct) return 0;
    if (!prevDisplayNotes || prevDisplayNotes.length === 0) return 0;

    const prevCount = options.prevNoteCount ?? prevDisplayNotes.length;
    const prevHasRoot = options.prevHasRoot ?? prevDisplayNotes.some(n => n.role === 'R');

    let bestIdx = 0;
    let bestScore = Infinity;

    availableVoicings.forEach((v, idx) => {
        const resolved = resolveVoicing(v, p.root, ct);
        if (!resolved) return;
        const currSemis = resolved.displayNotes.map(n => n.semi);
        const prevSemis = prevDisplayNotes.map(n => n.semi);

        let totalDist = 0;
        currSemis.forEach(cs => {
            const minD = Math.min(...prevSemis.map(ps => Math.abs(cs - ps)));
            totalDist += minD;
        });
        // 平均每顆音的移動距離
        const avgDist = totalDist / currSemis.length;

        // 同層級優先權：避免從 3 音 Rootless 突然跳到 2 音 Guide Tones 或帶根音按法
        const currHasRoot = resolved.displayNotes.some(n => n.role === 'R');
        let penalty = 0;
        if (currHasRoot !== prevHasRoot) penalty += 6;
        if (currSemis.length !== prevCount) penalty += 3;

        const score = avgDist + penalty;
        if (score < bestScore) {
            bestScore = score;
            bestIdx = idx;
        }
    });

    return bestIdx;
}

/**
 * 產生前一個和弦到目前和弦的白話手指移動提示
 */
export function computeVoiceLeadingHint(prevDisplayNotes, currDisplayNotes, preferSharps = false) {
    if (!prevDisplayNotes?.length || !currDisplayNotes?.length) return '';

    const prevSemis = prevDisplayNotes.map(n => n.semi);
    const held = [];
    const moves = [];

    currDisplayNotes.forEach(curr => {
        let nearest = prevSemis[0];
        let minDiff = curr.semi - prevSemis[0];
        prevSemis.forEach(ps => {
            const d = curr.semi - ps;
            if (Math.abs(d) < Math.abs(minDiff)) {
                minDiff = d;
                nearest = ps;
            }
        });

        const currName = displayNote(curr.pitchClass, preferSharps);
        const prevName = displayNote((nearest % 12 + 12) % 12, preferSharps);

        if (minDiff === 0) {
            held.push(currName);
        } else if (Math.abs(minDiff) <= 2) {
            const dir = minDiff > 0 ? '升' : '降';
            const step = Math.abs(minDiff) === 1 ? '半音' : '全音';
            moves.push(`${prevName} → ${currName}（${dir}${step}）`);
        }
    });

    const parts = [];
    if (held.length > 0) parts.push(`${held.join('、')} 保留不動`);
    if (moves.length > 0) parts.push(moves.slice(0, 2).join('，'));
    return parts.join('；');
}

/**
 * 檢查目前 MIDI 按下的琴鍵是否符合目標 Voicing
 * 預設以 Pitch Class（音名）判定，不限制八度，降低初學者找音門檻；同時排除多按的錯音
 */
export function checkMidiMatch(pressedMidiNotes, targetDisplayNotes, strictOctave = false) {
    if (!targetDisplayNotes || targetDisplayNotes.length === 0) return false;
    if (!pressedMidiNotes || pressedMidiNotes.length === 0) return false;

    if (strictOctave) {
        // C3 = MIDI 48
        const targetMidis = new Set(targetDisplayNotes.map(n => 48 + n.semi));
        const pressedSet = new Set(pressedMidiNotes);
        if (pressedSet.size !== targetMidis.size) return false;
        for (const m of targetMidis) {
            if (!pressedSet.has(m)) return false;
        }
        return true;
    }

    const pressedPitchClasses = new Set(pressedMidiNotes.map(m => m % 12));
    const targetPitchClasses = new Set(targetDisplayNotes.map(n => n.pitchClass));
    if (pressedPitchClasses.size !== targetPitchClasses.size) return false;
    for (const pc of targetPitchClasses) {
        if (!pressedPitchClasses.has(pc)) return false;
    }
    return true;
}

export function getDegreeLabel(root, key, ct) {
    const ri = ni(root);
    const ki = ni(key);
    const diff = (ri - ki + 12) % 12;
    const degMap = { 0: 'I', 1: '♭II', 2: 'II', 3: '♭III', 4: 'III', 5: 'IV', 6: '♭V/♯IV', 7: 'V', 8: '♭VI', 9: 'VI', 10: '♭VII', 11: 'VII' };
    return `${degMap[diff]} / ${displayNote(key, isSharpKey(key))}`;
}

export function isDom(name) {
    if (!name) return false;
    const p = parseChord(name);
    const t = p ? p.type : name;
    return ['7', '9', '13', '7b9', '7#9', '7alt'].includes(t);
}

export function tritoneSub(name) {
    const p = parseChord(name);
    if (!p) return null;
    const idx = (ni(p.root) + 6) % 12;
    const n = NOTES[idx];
    // 基於原和弦類型給予合適的代理類型（通常是 7, 13 或 7#11）
    let type = '7';
    if (p.type === '13' || p.type === '9') type = '13';
    return (SHARP_TO_FLAT_NICE[n] || n) + type;
}

export function getAlteredVersion(name) {
    const p = parseChord(name);
    if (!p || !isDom(p.type)) return null;
    return (SHARP_TO_FLAT_NICE[p.root] || p.root) + '7b9';
}

export function getTritoneNotes(root, type) {
    const p = { root, type };
    const isMin = type.includes('m') && !type.includes('maj');
    // Dominant 7th 的 tritone 是 3rd 和 7th
    return {
        third: noteAt(root, isMin ? 3 : 4),
        seventh: noteAt(root, 10)
    };
}

export function getBackCycle(root) {
    const ri = ni(root);
    const vRoot = NOTES[(ri + 7) % 12];
    const iiRoot = NOTES[(ri + 2) % 12];
    return `${SHARP_TO_FLAT_NICE[iiRoot] || iiRoot}m7 → ${SHARP_TO_FLAT_NICE[vRoot] || vRoot}7`;
}

export function getBackCycle2(root) {
    const ri = ni(root);
    const v2Root = NOTES[(ri + 2) % 12];
    const ii2Root = NOTES[(ri + 9) % 12];
    return `${SHARP_TO_FLAT_NICE[ii2Root] || ii2Root}m7 → ${SHARP_TO_FLAT_NICE[v2Root] || v2Root}7`;
}

export function getRecommendedScales(chordType) {
    const names = CHORD_RECOMMENDED_SCALES[chordType] || [CTYPES[chordType]?.scale].filter(Boolean);
    return names.map((name, idx) => ({
        name,
        primary: idx === 0,
        ...(SCALES[name] || { iv: [0, 2, 4, 5, 7, 9, 11], desc: '' })
    }));
}

/**
 * 計算建議音階在 2 八度鍵盤 (0..23, C3..B4) 上的顯示資料與試聽音高
 */
export function resolveScaleNotes(root, scaleName, ct, preferSharps = false) {
    const scaleDef = SCALES[scaleName];
    const rootIdx = ni(root);
    if (!scaleDef || rootIdx < 0) return null;

    const thirdIv = ct?.iv?.includes(4) ? 4 : (ct?.iv?.includes(3) ? 3 : null);
    const seventhIv = ct?.iv?.includes(11) ? 11 : (ct?.iv?.includes(10) ? 10 : (ct?.iv?.includes(9) && !ct?.iv?.includes(10) ? 9 : null));
    const avoidSet = new Set(ct?.avoid || []);

    const ivWithOctave = [...scaleDef.iv, 12];
    const displayNotes = ivWithOctave.map(iv => {
        const semi = rootIdx + iv;
        const pc = semi % 12;
        const noteName = displayNote(pc, preferSharps);
        const modIv = iv % 12;
        const isRoot = modIv === 0;
        const is3th = thirdIv !== null && modIv === thirdIv;
        const is7th = seventhIv !== null && modIv === seventhIv;
        const isAvoid = avoidSet.has(modIv);

        return {
            semi,
            pitchClass: pc,
            role: isRoot ? 'R' : noteName,
            noteName,
            isBass: isRoot,
            is3th,
            is7th,
            isAvoid
        };
    });

    const noteNames = scaleDef.iv.map(iv => displayNote((rootIdx + iv) % 12, preferSharps));

    return {
        scaleName,
        desc: scaleDef.desc,
        noteNames,
        displayNotes,
        c3Offsets: displayNotes.map(n => n.semi)
    };
}

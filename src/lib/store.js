import { writable, derived, get } from 'svelte/store';
import { SONGS, CTYPES, VOICINGS } from './constants.js';
import { transposeChord, getTransposeDelta, isSharpKey, parseChord, resolveVoicing, findBestVoicingIndex } from './music-theory.js';

const defaultSong = SONGS.practice[0]; // 預設載入 ii-V-I (Major) 練習，打開即可練

export const currentSong = writable(defaultSong);
export const currentKey = writable(defaultSong.key);
export const currentChordIdx = writable(0);
export const isPlaying = writable(false);
export const bpm = writable(defaultSong.bpm || 80);

export const currentBeat = writable(-1);
export const selectedVoicingIdx = writable(0); // 0 = Guide Tones (3rd + 7th)
export const selectedScaleIdx = writable(0); // 0 = 主推薦音階
export const audioStatus = writable('');
export const audioInitialized = writable(false);

// 學習體驗與伴奏設定
export const practiceMode = writable('focus'); // 'focus' (平板譜架專注) | 'theory' (完整樂理)
export const bassAccompaniment = writable(true); // 是否自動補上 Bass 根音
export const metronomeEnabled = writable(true); // 是否播放輕柔節拍聲
export const autoVoiceLeading = writable(false); // 是否自動選擇最短聲部導引 Voicing
export const rhythmStyle = writable('swing'); // 'swing' | 'bossa' | 'ballad'

// 追蹤上一個實際使用的 Voicing 音高陣列，讓「順指提示」精準對應實際切換
export const lastVoicingNotes = writable(null);

// Web MIDI 與 Wait Mode 狀態
export const waitMode = writable(true); // Wait Mode: 按對當前和弦自動跳下一個
export const strictOctave = writable(false); // false = 音名對即可，不限八度
export const midiAudioFeedback = writable(true); // 按下 MIDI 鍵盤時是否透過瀏覽器發聲
export const sustainPedal = writable(false);
export const midiSupported = writable(true);
export const midiConnected = writable(false);
export const midiDeviceName = writable('');
export const midiError = writable('');
export const pressedMidiNotes = writable([]); // e.g. [53, 57, 60]
export const midiMatchSuccess = writable(false); // 按對時的瞬間視覺回饋

// 根據 currentKey 即時計算移調後的和弦進行
export const activeChords = derived(
    [currentSong, currentKey],
    ([$song, $key]) => {
        if (!$song) return [];
        const delta = getTransposeDelta($song.key, $key);
        if (delta === 0) return $song.chords;
        const preferSharps = isSharpKey($key);
        return $song.chords.map(ch => transposeChord(ch, delta, preferSharps));
    }
);

/**
 * 統一的和弦跳轉 helper：同時記錄前一個 Voicing 並處理自動順指
 */
export function goToChord(nextIdx) {
    const chords = get(activeChords);
    if (!chords.length) return;
    const len = chords.length;
    const normalizedIdx = ((nextIdx % len) + len) % len;
    const prevIdx = get(currentChordIdx);

    let prevResolvedNotes = null;
    if (prevIdx >= 0 && prevIdx < len && prevIdx !== normalizedIdx) {
        const prevCh = chords[prevIdx];
        const pp = parseChord(prevCh);
        const pct = pp ? CTYPES[pp.type] : null;
        if (pp && pct) {
            const prevAvail = VOICINGS.filter(v => v.types.includes(pp.type));
            const selIdx = get(selectedVoicingIdx);
            const pv = (selIdx >= 0 && selIdx < prevAvail.length) ? prevAvail[selIdx] : prevAvail[0];
            prevResolvedNotes = pv ? resolveVoicing(pv, pp.root, pct)?.displayNotes || null : null;
        }
    }

    lastVoicingNotes.set(prevResolvedNotes);
    currentChordIdx.set(normalizedIdx);

    if (get(autoVoiceLeading) && prevResolvedNotes && chords[normalizedIdx]) {
        const np = parseChord(chords[normalizedIdx]);
        const nextAvail = np ? VOICINGS.filter(v => v.types.includes(np.type)) : [];
        if (nextAvail.length > 0) {
            selectedVoicingIdx.set(findBestVoicingIndex(prevResolvedNotes, chords[normalizedIdx], nextAvail));
        }
    }
}

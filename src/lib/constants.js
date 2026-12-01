export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NICE = n => ({ 'C#': 'C♯', 'D#': 'D♯', 'F#': 'F♯', 'G#': 'G♯', 'A#': 'A♯', 'Db': 'D♭', 'Eb': 'E♭', 'Gb': 'G♭', 'Ab': 'A♭', 'Bb': 'B♭' }[n] || n);
export const FLAT_TO_SHARP = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' };
export const SHARP_TO_FLAT_NICE = { 'C#': 'D♭', 'D#': 'E♭', 'F#': 'G♭', 'G#': 'A♭', 'A#': 'B♭' };

export function ni(n) {
    n = FLAT_TO_SHARP[n] || n;
    return NOTES.indexOf(n);
}

export function noteAt(root, semi, preferSharps = false) {
    const r = ni(root);
    if (r < 0) return '?';
    const idx = (r + semi) % 12;
    const n = NOTES[idx];
    if (preferSharps) return NOTE_NICE(n);
    return SHARP_TO_FLAT_NICE[n] || NOTE_NICE(n);
}

export const displayNote = (n, preferSharps = false) => {
    let note;
    if (typeof n === 'number') {
        note = NOTES[n % 12];
    } else {
        note = n;
    }
    if (preferSharps) return NOTE_NICE(note);
    return SHARP_TO_FLAT_NICE[note] || NOTE_NICE(note);
};

// Chord type definitions
// color / avoid 使用 0-11 或延伸半音偏移，搭配 INTERVAL_NAMES 顯示精確度數與音名
export const CTYPES = {
    'maj7': { iv: [0, 4, 7, 11], tension: 1, fn: 'tonic', scale: 'Ionian', avoid: [5], color: [14, 9], name: 'Major 7th' },
    'm7': { iv: [0, 3, 7, 10], tension: 2, fn: 'subdominant', scale: 'Dorian', avoid: [], color: [14, 9], name: 'Minor 7th' },
    '7': { iv: [0, 4, 7, 10], tension: 5, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [14, 21], name: 'Dominant 7th' },
    'm7b5': { iv: [0, 3, 6, 10], tension: 7, fn: 'subdominant', scale: 'Locrian ♮2', avoid: [1], color: [14, 8], name: 'Half-diminished' },
    'dim7': { iv: [0, 3, 6, 9], tension: 8, fn: 'dominant', scale: 'Whole-Half Dim', avoid: [], color: [14, 17], name: 'Diminished 7th' },
    'maj7#11': { iv: [0, 4, 7, 11], tension: 3, fn: 'tonic', scale: 'Lydian', avoid: [], color: [18, 14], name: 'Lydian maj7' },
    'm9': { iv: [0, 3, 7, 10, 14], tension: 3, fn: 'subdominant', scale: 'Dorian', avoid: [], color: [14, 9], name: 'Minor 9th' },
    '9': { iv: [0, 4, 7, 10, 14], tension: 4, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [14, 21], name: 'Dominant 9th' },
    '7b9': { iv: [0, 4, 7, 10, 13], tension: 9, fn: 'dominant', scale: 'HW Diminished', avoid: [], color: [13, 21], name: '7♭9 (Dominant)' },
    '7#9': { iv: [0, 4, 7, 10, 15], tension: 9, fn: 'dominant', scale: 'HW Diminished', avoid: [], color: [15, 20], name: '7♯9 (Hendrix)' },
    '7alt': { iv: [0, 4, 10, 13, 15, 20], tension: 10, fn: 'dominant', scale: 'Altered Scale', avoid: [], color: [13, 15, 20], name: 'Altered Dominant' },
    '13': { iv: [0, 4, 7, 10, 14, 21], tension: 5, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [14, 21], name: 'Dominant 13th' },
    'mMaj7': { iv: [0, 3, 7, 11], tension: 4, fn: 'tonic', scale: 'Mel. Minor', avoid: [], color: [14, 9], name: 'Minor-Major 7th' },
};

export const INTERVAL_NAMES = {
    0: 'R', 1: '♭2', 2: '2', 3: 'm3', 4: 'M3', 5: 'P4', 6: '♭5', 7: 'P5', 8: '♭13', 9: 'M6', 10: 'm7', 11: 'M7',
    13: '♭9', 14: 'M9', 15: '♯9', 17: '11', 18: '♯11', 20: '♭13', 21: 'M13'
};

// Songs database
export const SONGS = {
    bebop: [
        {
            title: 'Autumn Leaves', key: 'G', genre: 'bebop',
            chords: ['Am7b5', 'D7b9', 'Gm7', 'Gm7', 'Cm7', 'F7', 'Bbmaj7', 'Bbmaj7', 'Ebmaj7', 'Ebmaj7', 'Am7b5', 'D7b9', 'Gm7', 'Gm7'],
            bpm: 120, desc: 'Key: g minor · 最經典 ii-V-i 練習'
        },
        {
            title: 'All The Things You Are', key: 'Ab', genre: 'bebop',
            chords: ['Fm7', 'Bbm7', 'Eb7', 'Abmaj7', 'Dbmaj7', 'Dm7', 'G7', 'Cmaj7', 'Cm7', 'Fm7', 'Bb7', 'Ebmaj7', 'Abmaj7', 'Am7b5', 'D7', 'Gmaj7'],
            bpm: 110, desc: 'Key: A♭ · 多個 ii-V-I 轉調'
        },
        {
            title: 'There Will Never Be Another You', key: 'Eb', genre: 'bebop',
            chords: ['Ebmaj7', 'Cm7', 'Fm7', 'Bb7', 'Ebmaj7', 'Ebmaj7', 'Fm7', 'Bb7', 'Ebmaj7', 'Cm7', 'Fm7', 'Bb7'],
            bpm: 120, desc: 'Key: E♭ · 初學者友好的標準曲'
        },
        {
            title: "Stella By Starlight", key: 'Bb', genre: 'bebop',
            chords: ['Em7b5', 'A7b9', 'Cm7', 'F7', 'Fm7', 'Bb7', 'Ebmaj7', 'Ebmaj7', 'Am7b5', 'D7b9', 'Gm7', 'Gm7', 'Cm7', 'F7', 'Bbmaj7', 'Bbmaj7'],
            bpm: 110, desc: 'Key: B♭ · 豐富的 ii-V-I 色彩'
        },
        {
            title: 'Fly Me to the Moon', key: 'C', genre: 'bebop',
            chords: ['Am7', 'Dm7', 'G7', 'Cmaj7', 'Fmaj7', 'Bm7b5', 'E7b9', 'Am7', 'Am7', 'Dm7', 'G7', 'Cmaj7', 'Fmaj7', 'Bm7b5', 'E7b9', 'Am7'],
            bpm: 100, desc: 'Key: C · 循環進行，很適合初學'
        },
        {
            title: "Cherokee (A section)", key: 'Bb', genre: 'bebop',
            chords: ['Bbmaj7', 'Bbmaj7', 'Fm7', 'Bb7', 'Ebmaj7', 'Ebmaj7', 'Cm7', 'F7', 'Bbmaj7', 'Bbmaj7', 'Gm7', 'C7', 'Cm7', 'F7', 'Bbmaj7', 'Bbmaj7'],
            bpm: 200, desc: 'Key: B♭ · 速度挑戰！Charlie Parker 最愛'
        },
    ],
    bossa: [
        {
            title: 'Girl from Ipanema', key: 'F', genre: 'bossa',
            chords: ['Fmaj7', 'Fmaj7', 'G7', 'G7', 'Gm7', 'Gb7', 'Fmaj7', 'Fmaj7'],
            bpm: 120, desc: 'Key: F · Bossa 入門首選'
        },
        {
            title: 'The Girl from Ipanema (Bridge)', key: 'F', genre: 'bossa',
            chords: ['Gbmaj7', 'Gbmaj7', 'B7', 'B7', 'F#m7', 'D7', 'Gm7', 'Eb7', 'Am7', 'D7', 'Gm7', 'C7'],
            bpm: 120, desc: 'Key: F → 轉調 G♭ · Bridge 挑戰版'
        },
        {
            title: 'Wave', key: 'D', genre: 'bossa',
            chords: ['Dmaj7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'Dmaj7', 'Em7', 'A7', 'Dmaj7', 'F#m7', 'Bm7', 'Em7', 'A7', 'Dmaj7'],
            bpm: 130, desc: 'Key: D · Tom Jobim 經典'
        },
        {
            title: 'Corcovado (Quiet Nights)', key: 'C', genre: 'bossa',
            chords: ['Cmaj7', 'Bm7b5', 'E7b9', 'Am7', 'Cm7', 'F7', 'Bbmaj7', 'A7', 'Dm7', 'G7', 'Cmaj7', 'Cmaj7'],
            bpm: 80, desc: 'Key: C · Jobim 最美情歌'
        },
        {
            title: 'Desafinado', key: 'F', genre: 'bossa',
            chords: ['Fmaj7', 'G7', 'Gm7', 'C7', 'Fmaj7', 'F#dim7', 'Gm7', 'E7', 'Am7', 'D7', 'Gm7', 'C7', 'F#m7', 'B7', 'Fmaj7'],
            bpm: 116, desc: 'Key: F · 充滿意外和聲的名曲'
        },
    ],
    practice: [
        {
            title: 'ii-V-I (Major) 練習', key: 'C', genre: 'practice',
            chords: ['Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Em7', 'A7', 'Dmaj7', 'Dmaj7', 'F#m7', 'B7', 'Emaj7', 'Emaj7', 'Am7', 'D7', 'Gmaj7', 'Gmaj7'],
            bpm: 80, desc: '12個調練習版 · 從C開始'
        },
        {
            title: 'ii-V-i (Minor) 練習', key: 'A', genre: 'practice',
            chords: ['Bm7b5', 'E7b9', 'Am7', 'Am7', 'C#m7b5', 'F#7b9', 'Bm7', 'Bm7', 'Em7b5', 'A7b9', 'Dm7', 'Dm7'],
            bpm: 80, desc: '小調 ii-V-i · 包含 7♭9'
        },
        {
            title: 'Tritone Sub 對照練習', key: 'C', genre: 'practice',
            chords: ['Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Dm7', 'Db7', 'Cmaj7', 'Cmaj7'],
            bpm: 90, desc: '第1-4小節原版，5-8小節三全音代理'
        },
        {
            title: 'Blues in F', key: 'F', genre: 'practice',
            chords: ['F7', 'Bb7', 'F7', 'Cm7', 'F7', 'Bb7', 'Bdim7', 'F7', 'Am7b5', 'D7b9', 'Gm7', 'C7'],
            bpm: 120, desc: 'Jazz Blues · 12小節'
        },
        {
            title: 'Rhythm Changes (A)', key: 'Bb', genre: 'practice',
            chords: ['Bbmaj7', 'G7', 'Cm7', 'F7', 'Bbmaj7', 'Bbmaj7', 'Cm7', 'F7', 'Fm7', 'Bb7', 'Ebmaj7', 'Ebmaj7', 'Dm7', 'G7', 'Cm7', 'F7'],
            bpm: 180, desc: "Key: B♭ · Charlie Parker 常用"
        },
        {
            title: 'Altered & Tritone 實戰', key: 'C', genre: 'practice',
            chords: ['Dm7', 'G7alt', 'Cmaj7', 'A7b9', 'Dm7', 'Db13', 'Cmaj7', 'Cmaj7'],
            bpm: 85, desc: "進階和聲練習 · 包含 Alt 與 Tritone Sub"
        },
    ]
};

// Voicing definitions
export const VOICINGS = [
    {
        name: 'Guide Tones (3rd + 7th)',
        level: '新手首選',
        recommended: true,
        types: ['maj7', 'm7', '7', 'm7b5', 'dim7', 'maj7#11', 'm9', '9', '7b9', '7#9', '7alt', '13', 'mMaj7'],
        build: (root, ct) => {
            const third = ct.iv.includes(4) ? 4 : 3;
            const seventh = ct.iv.includes(11) ? 11 : (ct.iv.includes(9) && !ct.iv.includes(10) ? 9 : 10);
            return {
                notes: [
                    { semi: third, role: '3rd', finger: 4 },
                    { semi: seventh, role: '7th', finger: 1 },
                ],
                bassIdx: -1,
                tip: '<strong>2音骨幹 (Guide Tones)</strong>：只彈 3rd 與 7th 兩根手指！這兩個音決定了 90% 的和弦性格。開啟 Bass 伴奏後，只用兩根手指就能彈完整首爵士標準曲。'
            };
        }
    },
    {
        name: 'Shell Voicing',
        level: '入門',
        recommended: false,
        types: ['maj7', 'm7', '7', 'm7b5', 'dim7', 'maj7#11', '9', '13', 'm9', '7b9', '7#9', '7alt', 'mMaj7'],
        build: (root, ct) => {
            const third = ct.iv.includes(4) ? 4 : 3;
            const seventh = ct.iv.includes(11) ? 11 : (ct.iv.includes(9) && !ct.iv.includes(10) ? 9 : 10);
            return {
                notes: [
                    { semi: 0, role: 'Root', finger: 5 },
                    { semi: third, role: '3rd', finger: 2 },
                    { semi: seventh, role: '7th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>Shell Voicing</strong>：彈奏 Root-3rd-7th，定位感清晰、和弦功能明確，適合沒有貝斯伴奏的獨奏伴奏起手。'
            };
        }
    },
    {
        name: 'Rootless A (3-7-9)',
        level: '推薦',
        recommended: true,
        types: ['maj7', 'm7', '7', '9', '13', '7b9', '7#9', 'm9', 'maj7#11'],
        build: (root, ct) => {
            const isMin = ct.iv.includes(3);
            const third = isMin ? 3 : 4;
            const seventh = ct.iv.includes(11) ? 11 : 10;
            const ninth = ct.iv.includes(13) ? 13 : (ct.iv.includes(15) ? 15 : 14);
            const ninthRole = ninth === 13 ? '♭9' : (ninth === 15 ? '♯9' : '9th');
            return {
                notes: [
                    { semi: third, role: '3rd', finger: 5 },
                    { semi: seventh, role: '7th', finger: 3 },
                    { semi: ninth, role: ninthRole, finger: 1 },
                ],
                bassIdx: -1,
                tip: '<strong>Rootless A型 (3-7-9)</strong>：左手省略根音，從 3rd 開始往上疊。這是現代爵士伴奏的核心聲響，配合貝斯手或自動 Bass 伴奏聽感極佳。'
            };
        }
    },
    {
        name: 'Rootless B (7-9-3)',
        level: '推薦',
        recommended: true,
        types: ['maj7', 'm7', '7', '9', '13', '7b9', 'm9', 'maj7#11'],
        build: (root, ct) => {
            const isMin = ct.iv.includes(3);
            const seventh = ct.iv.includes(11) ? 11 : 10;
            const third = (isMin ? 3 : 4) + 12;
            const ninth = ct.iv.includes(13) ? 13 : 14;
            const ninthRole = ninth === 13 ? '♭9' : '9th';
            return {
                notes: [
                    { semi: seventh, role: '7th', finger: 5 },
                    { semi: ninth, role: ninthRole, finger: 3 },
                    { semi: third, role: '3rd', finger: 1 },
                ],
                bassIdx: -1,
                tip: '<strong>Rootless B型 (7-9-3)</strong>：由低到高為 7th → 9th → 3rd。在 ii-V-I 進行中與 A 型交替使用，手指幾乎不用移動！'
            };
        }
    },
    {
        name: 'Altered Voicing (Rootless)',
        level: '精選',
        recommended: false,
        types: ['7b9', '7#9', '7alt'],
        build: (root, ct) => {
            if (ct.iv.includes(20)) {
                // 7alt: 保留 3rd(4) 與 7th(10)，加入 ♭13(8) 與 ♯9(15)
                return {
                    notes: [
                        { semi: 4, role: '3rd', finger: 5 },
                        { semi: 8, role: '♭13', finger: 3 },
                        { semi: 10, role: '7th', finger: 2 },
                        { semi: 15, role: '♯9', finger: 1 },
                    ],
                    bassIdx: -1,
                    tip: '<strong>Altered Voicing</strong>：保留屬七和弦的核心 3-7 三全音，並加入 ♭13 與 ♯9 製造強烈的張力與解決動力。'
                };
            }
            const topNote = ct.iv.includes(15) ? 15 : 13;
            return {
                notes: [
                    { semi: 4, role: '3rd', finger: 5 },
                    { semi: 10, role: '7th', finger: 2 },
                    { semi: topNote, role: topNote === 15 ? '♯9' : '♭9', finger: 1 },
                ],
                bassIdx: -1,
                tip: '<strong>變化屬和弦 Voicing</strong>：保留 3rd 與 7th 的同時加上 ♭9 或 ♯9，適合製造 Bebop 的緊張感並解決至主和弦。'
            };
        }
    },
    {
        name: '3+7 + Color Tone',
        level: '進階',
        recommended: false,
        types: ['7b9', '7#9', 'm7b5', 'dim7', '13', 'maj7#11'],
        build: (root, ct) => {
            if (ct.iv.includes(6) && ct.iv.includes(3)) {
                // m7b5 or dim7: 必須包含 m3(3) 與 ♭5(6)
                const isDim = ct.iv.includes(9) && !ct.iv.includes(10);
                return {
                    notes: [
                        { semi: 3, role: '3rd', finger: 5 },
                        { semi: 6, role: '♭5', finger: 3 },
                        { semi: isDim ? 9 : 10, role: isDim ? 'bb7' : '7th', finger: 1 },
                    ],
                    bassIdx: -1,
                    tip: isDim
                        ? '<strong>減七和弦核心音</strong>：由小三度堆疊的 m3 - ♭5 - bb7，對稱張力強，常用於經過和弦。'
                        : '<strong>半減七核心音 (m7♭5)</strong>：m3 - ♭5 - 7th 完整呈現小調 ii 級的憂鬱色彩。'
                };
            }
            if (ct.iv.includes(21)) {
                // 13th: 7 - 3 - 13
                return {
                    notes: [
                        { semi: 10, role: '7th', finger: 5 },
                        { semi: 16, role: '3rd', finger: 2 },
                        { semi: 21, role: '13th', finger: 1 },
                    ],
                    bassIdx: -1,
                    tip: '<strong>13th 色彩按法</strong>：7th → 3rd → 13th，開闊明亮的屬和弦聲響。'
                };
            }
            if (ct.iv.includes(11)) {
                // maj7#11: 3 - #11 - 7 (緊湊 Lydian 聲響，跨度僅 7 半音)
                return {
                    notes: [
                        { semi: 4, role: '3rd', finger: 5 },
                        { semi: 6, role: '♯11', finger: 3 },
                        { semi: 11, role: '7th', finger: 1 },
                    ],
                    bassIdx: -1,
                    tip: '<strong>Lydian ♯11 聲響</strong>：3rd → ♯11 → 7th 帶出夢幻漂浮感，適合曲末解決和弦。'
                };
            }
            const ext = ct.iv.find(x => x > 11) || 13;
            return {
                notes: [
                    { semi: 4, role: '3rd', finger: 5 },
                    { semi: 10, role: '7th', finger: 2 },
                    { semi: ext, role: ext === 15 ? '♯9' : '♭9', finger: 1 },
                ],
                bassIdx: -1,
                tip: '<strong>3rd + 7th + 變化音</strong>：保留 tritone（3rd 和 7th），加入 ♭9 或 ♯9 製造極大張力。'
            };
        }
    },
    {
        name: 'Root Position (帶根音)',
        level: '基礎',
        recommended: false,
        types: ['maj7', 'm7', '7', 'm7b5', 'dim7', 'mMaj7'],
        build: (root, ct) => {
            const isMin = ct.iv.includes(3);
            const fifth = ct.iv.includes(7) ? 7 : 6;
            const seventh = ct.iv.includes(11) ? 11 : (ct.iv.includes(9) && !ct.iv.includes(10) ? 9 : 10);
            return {
                notes: [
                    { semi: 0, role: 'Root', finger: 5 },
                    { semi: isMin ? 3 : 4, role: '3rd', finger: 3 },
                    { semi: fifth, role: ct.iv.includes(6) ? '♭5' : 'P5', finger: 2 },
                    { semi: seventh, role: seventh === 9 ? 'bb7' : '7th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>根音位置</strong>：Root 在最低，往上疊 3rd-5th-7th。適合慢歌或獨奏時建立清楚的根音聽覺。'
            };
        }
    },
];

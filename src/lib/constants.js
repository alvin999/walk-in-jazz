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
export const CTYPES = {
    'maj7': { iv: [0, 4, 7, 11], tension: 1, fn: 'tonic', scale: 'Ionian', avoid: [5], color: [9, 6], name: 'Major 7th' },
    'm7': { iv: [0, 3, 7, 10], tension: 2, fn: 'subdominant', scale: 'Dorian', avoid: [], color: [9, 2], name: 'Minor 7th' },
    '7': { iv: [0, 4, 7, 10], tension: 5, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [2, 13, 6], name: 'Dominant 7th' },
    'm7b5': { iv: [0, 3, 6, 10], tension: 7, fn: 'dominant', scale: 'Locrian ♮2', avoid: [2], color: [11, 9], name: 'Half-diminished' },
    'dim7': { iv: [0, 3, 6, 9], tension: 8, fn: 'dominant', scale: 'Whole-Half Dim', avoid: [], color: [6], name: 'Diminished 7th' },
    'maj7#11': { iv: [0, 4, 7, 11], tension: 3, fn: 'tonic', scale: 'Lydian', avoid: [], color: [6, 9], name: 'Lydian maj7' },
    'm9': { iv: [0, 3, 7, 10, 14], tension: 3, fn: 'subdominant', scale: 'Dorian', avoid: [], color: [9], name: 'Minor 9th' },
    '9': { iv: [0, 4, 7, 10, 14], tension: 4, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [9, 13], name: 'Dominant 9th' },
    '7b9': { iv: [0, 4, 7, 10, 13], tension: 9, fn: 'dominant', scale: 'HW Diminished', avoid: [], color: [6, 13], name: '7♭9 (Dominant)' },
    '7#9': { iv: [0, 4, 7, 10, 15], tension: 9, fn: 'dominant', scale: 'HW Diminished', avoid: [], color: [6, 15], name: '7♯9 (Hendrix)' },
    '7alt': { iv: [0, 4, 10, 13, 15, 20], tension: 10, fn: 'dominant', scale: 'Altered Scale', avoid: [], color: [13, 15, 20], name: 'Altered Dominant' },
    '13': { iv: [0, 4, 7, 10, 14, 21], tension: 5, fn: 'dominant', scale: 'Mixolydian', avoid: [5], color: [9, 21], name: 'Dominant 13th' },
    'mMaj7': { iv: [0, 3, 7, 11], tension: 4, fn: 'tonic', scale: 'Mel. Minor', avoid: [], color: [11], name: 'Minor-Major 7th' },
};

export const INTERVAL_NAMES = {
    0: 'R', 3: 'm3', 4: 'M3', 6: '♭5', 7: 'P5', 9: 'M6', 10: 'm7', 11: 'M7',
    13: '♭9', 14: 'M9', 15: '♯9', 20: '♭13', 21: 'M13'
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
        name: 'Shell Voicing',
        level: '入門',
        recommended: false,
        types: ['maj7', 'm7', '7', '9', '13', 'm9', '7b9', '7#9'],
        build: (root, ct) => {
            const third = ct.iv.includes(4) ? 4 : 3;
            const seventh = ct.iv.includes(11) ? 11 : 10;
            return {
                notes: [
                    { semi: 0, role: 'Root', finger: 5 },
                    { semi: third, role: '3rd', finger: 2 },
                    { semi: seventh, role: '7th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>Shell Voicing</strong>：只彈 Root-3rd-7th，這三個音決定和弦性格。初學者先從這個開始，定位感清晰，和弦功能明確。'
            };
        }
    },
    {
        name: 'Rootless A (Freddie Green Style)',
        level: '推薦',
        recommended: true,
        types: ['maj7', 'm7', '7', '9', '13', '7b9', '7#9', 'm9'],
        build: (root, ct) => {
            const isDom = ct.fn === 'dominant';
            const isMin = ct.iv.includes(3);
            const third = isMin ? 3 : 4;
            const seventh = ct.iv.includes(11) ? 11 : 10;
            const ext = isDom ? 14 : (ct.iv.includes(9) ? 9 : 14);
            return {
                notes: [
                    { semi: third, role: '3rd', finger: 5 },
                    { semi: seventh, role: '7th', finger: 3 },
                    { semi: ext, role: '9th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>Rootless A型</strong>：左手省略根音，從 3rd 開始往上疊。這是爵士酸感的來源！貝斯手負責根音，你只彈 3-7-9，聲音更成熟、不「方」。注意 M3 和 m3 的差別決定大小調性格。'
            };
        }
    },
    {
        name: 'Altered Voicing (Rootless)',
        level: '精選',
        recommended: false,
        types: ['7b9', '7#9', '7alt'],
        build: (root, ct) => {
            const third = 4;
            const seventh = 10;
            const b9 = 13;
            const sharp9 = 15;
            const b13 = 20;

            // 根據類型選擇優先顯示的音
            const topNote = ct.iv.includes(15) ? sharp9 : b9;
            const midNote = ct.iv.includes(20) ? b13 : seventh;

            return {
                notes: [
                    { semi: third, role: '3rd', finger: 5 },
                    { semi: midNote, role: midNote === 20 ? '♭13' : '7th', finger: 3 },
                    { semi: topNote, role: topNote === 15 ? '♯9' : '♭9', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>Altered Voicing</strong>：這是爵士樂中最具現代感的聲音。保留了和弦的核心 (3, 7)，但加入了豐富的變化音 (♭9, ♯9, ♭13)。這能讓 Dominant 和弦產生強烈的解決動力。'
            };
        }
    },
    {
        name: 'Rootless B (Bill Evans Style)',
        level: '推薦',
        recommended: true,
        types: ['maj7', 'm7', '7', '9', '13', '7b9', 'm9'],
        build: (root, ct) => {
            const isDom = ct.fn === 'dominant';
            const isMin = ct.iv.includes(3);
            const seventh = ct.iv.includes(11) ? 11 : 10;
            const third = isMin ? 3 : 4;
            return {
                notes: [
                    { semi: seventh - 12 < 0 ? seventh : seventh - 12 + 12, role: '7th', finger: 5 },
                    { semi: third + 12, role: '3rd', finger: 2 },
                    { semi: (isDom ? 14 : 9) + (seventh < 5 ? 0 : 0), role: isDom ? '9th' : '13th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>Rootless B型</strong>：從 7th 開始（比 A型低一點），3rd 在中間，擴展音在最高。Bill Evans 的標誌聲音。A型和B型互換使用可以讓聲部進行更流暢（Voice Leading）。'
            };
        }
    },
    {
        name: '3+7 + Color Tone',
        level: '進階',
        recommended: false,
        types: ['7b9', '7#9', 'm7b5', 'dim7'],
        build: (root, ct) => {
            const isMin = ct.iv.includes(3);
            const third = isMin ? 3 : 4;
            const seventh = ct.iv.includes(11) ? 11 : 10;
            const ext = ct.iv.find(x => x > 11) || 13;
            return {
                notes: [
                    { semi: third - 12 < 0 ? third : third, role: '3rd', finger: 5 },
                    { semi: seventh, role: '7th', finger: 3 },
                    { semi: ext, role: ext === 13 ? '♭9' : ext === 15 ? '♯9' : '擴展音', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>3rd + 7th + 變化音</strong>：保留 tritone（3rd 和 7th），加入 ♭9 或 ♯9 製造極大張力。這是 Bebop 最「酸」的聲音，解決到 Im7 時有強烈滿足感。'
            };
        }
    },
    {
        name: 'Root Position (帶根音)',
        level: '基礎',
        recommended: false,
        types: ['maj7', 'm7', '7', 'm7b5', 'mMaj7'],
        build: (root, ct) => {
            const isMin = ct.iv.includes(3);
            const fifth = ct.iv.includes(7) ? 7 : 6;
            const seventh = ct.iv.includes(11) ? 11 : 10;
            return {
                notes: [
                    { semi: 0, role: 'Root', finger: 5 },
                    { semi: isMin ? 3 : 4, role: '3rd', finger: 3 },
                    { semi: fifth, role: ct.iv.includes(6) ? '♭5' : 'P5', finger: 2 },
                    { semi: seventh, role: '7th', finger: 1 },
                ],
                bassIdx: 0,
                tip: '<strong>根音位置</strong>：最傳統的按法，Root 在最低，往上疊 3rd-5th-7th。聲音「方正」但清晰，適合慢歌或solo時確認和弦感。獨奏時比較常用，有貝斯時改用 Rootless。'
            };
        }
    },
];

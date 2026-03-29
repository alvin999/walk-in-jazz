import { NOTES, ni, noteAt, FLAT_TO_SHARP, SHARP_TO_FLAT_NICE } from './constants.js';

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
        'dim7': 'dim7', 'maj7#11': 'maj7#11', 'm9': 'm9', '9': '9', '7b9': '7b9', '7#9': '7#9',
        '13': '13', 'mMaj7': 'mMaj7'
    };
    return { root, rawRoot, type: typeMap[raw] || raw };
}

export function formatCh(name) {
    return name
        .replace('b5', '♭5').replace('b9', '♭9').replace('#9', '♯9').replace('#11', '♯11')
        .replace(/([A-G])b/g, (m, n) => n + '♭')
        .replace(/([A-G])#/g, (m, n) => n + '♯');
}

export function getDegreeLabel(root, key, ct) {
    const ri = ni(root);
    const ki = ni(key);
    const diff = (ri - ki + 12) % 12;
    const degMap = { 0: 'I', 1: '♭II', 2: 'II', 3: '♭III', 4: 'III', 5: 'IV', 6: '♭V/♯IV', 7: 'V', 8: '♭VI', 9: 'VI', 10: '♭VII', 11: 'VII' };
    return `${degMap[diff]} / ${SHARP_TO_FLAT_NICE[key] || key}`;
}

export function isDom(name) {
    return /7|9|13/.test(name) && !name.includes('maj7') && !name.includes('dim');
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

import test from 'node:test';
import assert from 'node:assert/strict';
import { CTYPES, VOICINGS, NOTES, SONGS } from '../src/lib/constants.js';
import {
    parseChord,
    resolveVoicing,
    transposeChord,
    checkMidiMatch,
    computeVoiceLeadingHint,
    findBestVoicingIndex,
    getRecommendedScales,
    resolveScaleNotes
} from '../src/lib/music-theory.js';

test('All 12 keys x 13 chord types x available voicings resolve cleanly within 0..23', () => {
    let checked = 0;
    for (const root of NOTES) {
        for (const [type, ct] of Object.entries(CTYPES)) {
            const available = VOICINGS.filter(v => v.types.includes(type));
            assert.ok(available.length > 0, `Expected at least 1 voicing for ${root}${type}`);

            for (const v of available) {
                checked++;
                const res = resolveVoicing(v, root, ct);
                assert.ok(res && res.displayNotes.length >= 2, `Invalid voicing ${v.name} for ${root}${type}`);
                assert.equal(res.displayNotes.length, res.c3Offsets.length);

                for (let i = 0; i < res.displayNotes.length; i++) {
                    const semi = res.displayNotes[i].semi;
                    assert.ok(semi >= 0 && semi <= 23, `${v.name} ${root}${type} out of range: ${semi}`);
                    if (i > 0) {
                        assert.ok(semi > res.displayNotes[i - 1].semi, `${v.name} ${root}${type} not ascending`);
                    }
                }
            }
        }
    }
    assert.equal(checked, 696);
});

test('All preset song chords parse cleanly', () => {
    const allSongs = [...SONGS.bebop, ...SONGS.bossa, ...SONGS.practice];
    for (const song of allSongs) {
        for (const ch of song.chords) {
            const p = parseChord(ch);
            assert.ok(p && CTYPES[p.type], `Failed to parse chord "${ch}" in "${song.title}"`);
        }
    }
});

test('transposeChord preserves chord suffix and handles sharps/flats', () => {
    assert.equal(transposeChord('Dm7', 5, false), 'Gm7');
    assert.equal(transposeChord('G7alt', 5, false), 'C7alt');
    assert.equal(transposeChord('Cmaj7', 2, true), 'Dmaj7');
    assert.equal(transposeChord('Fmaj7', 1, false), 'Gbmaj7');
    assert.equal(transposeChord('Fmaj7', 1, true), 'F#maj7');
});

test('MIDI Wait Mode matching and Voice Leading hints', () => {
    const dm7 = resolveVoicing(VOICINGS[0], 'D', CTYPES['m7']); // Guide tones: F, C
    const g7 = resolveVoicing(VOICINGS[0], 'G', CTYPES['7']);   // Guide tones: B, F

    assert.equal(checkMidiMatch([41, 48], dm7.displayNotes, false), true);  // F2 + C3
    assert.equal(checkMidiMatch([41, 49], dm7.displayNotes, false), false); // F2 + Db3

    const hint = computeVoiceLeadingHint(dm7.displayNotes, g7.displayNotes, false);
    assert.match(hint, /C → B/);

    const availG7 = VOICINGS.filter(v => v.types.includes('7'));
    const bestIdx = findBestVoicingIndex(dm7.displayNotes, 'G7', availG7);
    assert.ok(bestIdx >= 0 && bestIdx < availG7.length);
});

test('All chord types have recommended scales resolving cleanly within 0..23', () => {
    for (const root of NOTES) {
        for (const [type, ct] of Object.entries(CTYPES)) {
            const scales = getRecommendedScales(type);
            assert.ok(scales.length >= 1, `Missing recommended scale for ${type}`);
            for (const sc of scales) {
                const res = resolveScaleNotes(root, sc.name, ct, false);
                assert.ok(res && res.displayNotes.length >= 6, `Invalid scale ${sc.name} for ${root}${type}`);
                for (const n of res.displayNotes) {
                    assert.ok(n.semi >= 0 && n.semi <= 23, `Scale note out of range: ${root} ${sc.name} semi=${n.semi}`);
                }
            }
        }
    }
});

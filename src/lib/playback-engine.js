import { get } from 'svelte/store';
import {
    activeChords,
    currentChordIdx,
    currentKey,
    isPlaying,
    bpm,
    currentBeat,
    selectedVoicingIdx,
    bassAccompaniment,
    metronomeEnabled,
    autoVoiceLeading
} from './store.js';
import * as Audio from './audio-engine.js';
import { parseChord, resolveVoicing, findBestVoicingIndex } from './music-theory.js';
import { VOICINGS, CTYPES } from './constants.js';
import { recordRoundComplete } from './practice-progress.js';

let timer = null;
let internalBeat = 0;
let lastPlayedNotes = null;

isPlaying.subscribe(playing => {
    if (timer) clearInterval(timer);
    if (playing) {
        internalBeat = 0;
        currentBeat.set(0);
        triggerBeat(0);
        startLoop();
    } else {
        currentBeat.set(-1);
        lastPlayedNotes = null;
    }
});

function startLoop() {
    const ms = 60000 / get(bpm);
    timer = setInterval(() => {
        tick();
    }, ms);
}

bpm.subscribe(() => {
    if (get(isPlaying)) {
        if (timer) clearInterval(timer);
        startLoop();
    }
});

function tick() {
    internalBeat = (internalBeat + 1) % 4;
    currentBeat.set(internalBeat);

    if (internalBeat === 0) {
        const chords = get(activeChords);
        if (chords.length > 0) {
            const prevIdx = get(currentChordIdx);
            const nextIdx = (prevIdx + 1) % chords.length;
            if (prevIdx === chords.length - 1 && nextIdx === 0) {
                recordRoundComplete(get(currentKey));
            }
            currentChordIdx.set(nextIdx);
        }
    }
    triggerBeat(internalBeat);
}

function triggerBeat(beat) {
    if (get(metronomeEnabled)) {
        Audio.playMetronomeClick(beat === 0);
    }

    const chords = get(activeChords);
    const idx = get(currentChordIdx);
    if (!chords.length || idx < 0 || idx >= chords.length) return;

    const ch = chords[idx];
    const p = parseChord(ch);
    const ct = p ? CTYPES[p.type] : null;
    if (!ct) return;

    const available = VOICINGS.filter(v => v.types.includes(p.type));
    if (available.length === 0) return;

    if (beat === 0) {
        let selIdx = get(selectedVoicingIdx);
        if (get(autoVoiceLeading) && lastPlayedNotes) {
            selIdx = findBestVoicingIndex(lastPlayedNotes, ch, available);
            selectedVoicingIdx.set(selIdx);
        } else if (selIdx < 0 || selIdx >= available.length) {
            selIdx = 0;
        }

        const v = available[selIdx];
        const resolved = resolveVoicing(v, p.root, ct);
        if (!resolved) return;

        lastPlayedNotes = resolved.displayNotes;
        const hasRootInVoicing = resolved.displayNotes.some(n => n.role === 'R');
        const includeBass = get(bassAccompaniment) && !hasRootInVoicing;

        Audio.playChord(p.root, resolved.c3Offsets, { includeBass });
    } else if (beat === 2 && get(bassAccompaniment)) {
        // 第 3 拍補一聲輕柔 Bass 根音增加律動感
        Audio.playBassNote(p.root, '4n');
    }
}

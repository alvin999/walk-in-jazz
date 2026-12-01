import * as Tone from 'tone';
import { get } from 'svelte/store';
import {
    activeChords,
    currentChordIdx,
    isPlaying,
    bpm,
    currentBeat,
    selectedVoicingIdx,
    bassAccompaniment,
    metronomeEnabled,
    rhythmStyle,
    goToChord
} from './store.js';
import * as Audio from './audio-engine.js';
import { parseChord, resolveVoicing } from './music-theory.js';
import { VOICINGS, CTYPES } from './constants.js';

let repeatId = null;
let stepIndex = 0; // 0..7 代表 1, 1&, 2, 2&, 3, 3&, 4, 4&
let isFirstBar = true;

function getTransport() {
    if (typeof window === 'undefined') return null;
    return typeof Tone.getTransport === 'function' ? Tone.getTransport() : Tone.Transport;
}

function stopTransport() {
    const transport = getTransport();
    if (transport) {
        if (repeatId !== null && typeof transport.clear === 'function') {
            transport.clear(repeatId);
        }
        if (typeof transport.stop === 'function') {
            transport.stop();
            transport.position = 0;
        }
    }
    repeatId = null;
    currentBeat.set(-1);
    stepIndex = 0;
    isFirstBar = true;
}

if (typeof window !== 'undefined') {
    isPlaying.subscribe(playing => {
        stopTransport();
        const transport = getTransport();
        if (playing && transport) {
            transport.bpm.value = get(bpm);
            stepIndex = 0;
            isFirstBar = true;
            repeatId = transport.scheduleRepeat((time) => {
                onEighthStep(stepIndex, time);
                stepIndex = (stepIndex + 1) % 8;
            }, '8n');
            transport.start();
        }
    });

    bpm.subscribe(val => {
        const transport = getTransport();
        if (transport?.bpm) {
            transport.bpm.rampTo(val, 0.05);
        }
    });
}

function onEighthStep(step, time) {
    const beat = Math.floor(step / 2);
    const isOnBeat = step % 2 === 0;

    if (isOnBeat) {
        // 使用 Tone.Draw 讓 UI 節拍點與實際音訊時間精準對齊
        Tone.Draw.schedule(() => {
            currentBeat.set(beat);
        }, time);
    }

    // 每小節第 1 拍 (step === 0) 若非剛啟動第一小節則切到下一個和弦
    if (step === 0) {
        if (isFirstBar) {
            isFirstBar = false;
        } else {
            const chords = get(activeChords);
            if (chords.length > 0) {
                const nextIdx = (get(currentChordIdx) + 1) % chords.length;
                goToChord(nextIdx);
            }
        }
    }

    if (isOnBeat && get(metronomeEnabled)) {
        Audio.playMetronomeClick(beat === 0, time);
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

    let selIdx = get(selectedVoicingIdx);
    if (selIdx < 0 || selIdx >= available.length) selIdx = 0;
    const resolved = resolveVoicing(available[selIdx], p.root, ct);
    if (!resolved) return;

    const hasRootInVoicing = resolved.displayNotes.some(n => n.role === 'R');
    const needBass = get(bassAccompaniment) && !hasRootInVoicing;
    const style = get(rhythmStyle);

    if (style === 'swing') {
        // Swing Comping: 第 1 拍長音或第 2 拍後半拍 (Charleston feel: step 0 & step 3)
        if (step === 0) {
            Audio.playChord(p.root, resolved.c3Offsets, { includeBass: needBass, duration: '4n', time, velocity: 0.85 });
        } else if (step === 3) {
            Audio.playChord(p.root, resolved.c3Offsets, { includeBass: false, duration: '8n', time, velocity: 0.65 });
        } else if (step === 4 && get(bassAccompaniment)) {
            Audio.playBassNote(p.root, '4n', time, 0.5);
        }
    } else if (style === 'bossa') {
        // Bossa Nova Clave-like comping: 1 (step 0), 2& (step 3), 4 (step 6)
        if (step === 0) {
            Audio.playChord(p.root, resolved.c3Offsets, { includeBass: needBass, duration: '4n', time, velocity: 0.82 });
        } else if (step === 3 || step === 6) {
            Audio.playChord(p.root, resolved.c3Offsets, { includeBass: false, duration: '8n', time, velocity: 0.62 });
        } else if (step === 4 && get(bassAccompaniment)) {
            Audio.playBassNote(p.root, '4n', time, 0.52);
        }
    } else {
        // Ballad: 第 1 拍溫暖長音鋪底，第 3 拍輕柔 Bass
        if (step === 0) {
            Audio.playChord(p.root, resolved.c3Offsets, { includeBass: needBass, duration: '2n', time, velocity: 0.78 });
        } else if (step === 4 && get(bassAccompaniment)) {
            Audio.playBassNote(p.root, '2n', time, 0.45);
        }
    }
}

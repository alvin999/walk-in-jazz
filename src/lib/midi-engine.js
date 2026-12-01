import { get } from 'svelte/store';
import {
    midiSupported,
    midiConnected,
    midiDeviceName,
    midiError,
    pressedMidiNotes,
    midiMatchSuccess,
    waitMode,
    strictOctave,
    midiAudioFeedback,
    sustainPedal,
    isPlaying,
    activeChords,
    currentChordIdx,
    currentKey,
    selectedVoicingIdx,
    bassAccompaniment,
    goToChord
} from './store.js';
import { CTYPES, VOICINGS } from './constants.js';
import { parseChord, resolveVoicing, checkMidiMatch } from './music-theory.js';
import * as Audio from './audio-engine.js';
import { recordRoundComplete } from './practice-progress.js';

let midiAccess = null;
const activeNotesSet = new Set();
const sustainedNotesSet = new Set();
let isPedalDown = false;
let advanceLock = false;

export function checkMidiSupport() {
    const supported = typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
    midiSupported.set(supported);
    return supported;
}

export async function connectMidi() {
    if (!checkMidiSupport()) {
        midiError.set('此瀏覽器不支援 Web MIDI（建議使用 Android/桌面 Chrome，或 iPad 請用 Web MIDI Browser）');
        return false;
    }

    try {
        midiError.set('');
        midiAccess = await navigator.requestMIDIAccess({ sysex: false });
        bindInputs();
        midiAccess.onstatechange = () => bindInputs();
        return true;
    } catch (err) {
        midiConnected.set(false);
        midiError.set('無法取得 MIDI 權限，請確認已接上電鋼琴並允許瀏覽器存取。');
        return false;
    }
}

function bindInputs() {
    if (!midiAccess) return;
    const inputs = Array.from(midiAccess.inputs.values());
    if (inputs.length === 0) {
        midiConnected.set(false);
        midiDeviceName.set('');
        return;
    }

    inputs.forEach(input => {
        input.onmidimessage = handleMidiMessage;
    });

    midiConnected.set(true);
    midiDeviceName.set(inputs[0].name || 'MIDI 鍵盤');
}

function handleMidiMessage(event) {
    const [status, data1, data2] = event.data;
    const command = status & 0xf0;

    if (command === 0x90 && data2 > 0) {
        const note = data1;
        sustainedNotesSet.delete(note);
        activeNotesSet.add(note);
        pressedMidiNotes.set(Array.from(activeNotesSet));
        if (get(midiAudioFeedback)) {
            Audio.noteOn(note, data2 / 127);
        }
        evaluateWaitMode();
    } else if (command === 0x80 || (command === 0x90 && data2 === 0)) {
        const note = data1;
        activeNotesSet.delete(note);
        pressedMidiNotes.set(Array.from(activeNotesSet));
        if (isPedalDown) {
            sustainedNotesSet.add(note);
        } else {
            Audio.noteOff(note);
        }
    } else if (command === 0xb0 && data1 === 64) {
        // Sustain Pedal (CC 64)
        const nextDown = data2 >= 64;
        if (isPedalDown && !nextDown) {
            for (const n of sustainedNotesSet) {
                if (!activeNotesSet.has(n)) {
                    Audio.noteOff(n);
                }
            }
            sustainedNotesSet.clear();
        }
        isPedalDown = nextDown;
        sustainPedal.set(nextDown);
    }
}

function getCurrentTargetResolved() {
    const chords = get(activeChords);
    const idx = get(currentChordIdx);
    if (!chords.length || idx < 0 || idx >= chords.length) return null;

    const ch = chords[idx];
    const p = parseChord(ch);
    const ct = p ? CTYPES[p.type] : null;
    if (!p || !ct) return null;

    const available = VOICINGS.filter(v => v.types.includes(p.type));
    if (!available.length) return null;

    const selIdx = get(selectedVoicingIdx);
    const v = (selIdx >= 0 && selIdx < available.length) ? available[selIdx] : available[0];
    return { p, available, resolved: resolveVoicing(v, p.root, ct) };
}

function evaluateWaitMode() {
    if (advanceLock || !get(waitMode) || get(isPlaying)) return;

    const target = getCurrentTargetResolved();
    if (!target?.resolved) return;

    const pressed = Array.from(activeNotesSet);
    const matched = checkMidiMatch(pressed, target.resolved.displayNotes, get(strictOctave));

    if (matched) {
        advanceLock = true;
        midiMatchSuccess.set(true);

        // 若開啟 Bass 伴奏且 Voicing 沒含 Root，按對時補一聲低音回饋
        const hasRoot = target.resolved.displayNotes.some(n => n.role === 'R');
        if (get(bassAccompaniment) && !hasRoot) {
            Audio.playBassNote(target.p.root, '2n');
        }

        setTimeout(() => {
            midiMatchSuccess.set(false);
            const chords = get(activeChords);
            if (chords.length > 0) {
                const prevIdx = get(currentChordIdx);
                const nextIdx = (prevIdx + 1) % chords.length;
                if (prevIdx === chords.length - 1 && nextIdx === 0) {
                    recordRoundComplete(get(currentKey));
                }
                goToChord(nextIdx);
            }
            // 短暫解鎖，避免同一手按鍵尚未放開就連續跳過下一個和弦
            setTimeout(() => {
                advanceLock = false;
            }, 220);
        }, 380);
    }
}

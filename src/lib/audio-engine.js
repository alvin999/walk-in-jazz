import * as Tone from 'tone';

let sampler = null;
let reverb = null;
let metroSynth = null;
let isLoaded = false;
let initPromise = null;

export async function initAudio(onLoadCallback) {
    if (sampler) {
        if (Tone.context.state !== 'running') {
            await Tone.context.resume();
        }
        return;
    }
    if (initPromise) return initPromise;

    initPromise = (async () => {
        await Tone.start();
        if (Tone.context.state !== 'running') {
            await Tone.context.resume();
        }

        reverb = new Tone.Reverb({
            decay: 2.2,
            wet: 0.28
        }).toDestination();

        // 輕柔節拍器提示音 (Woodblock / Rimshot 感)
        metroSynth = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.002, decay: 0.04, sustain: 0, release: 0.02 },
            volume: -14
        }).toDestination();

        sampler = new Tone.Sampler({
            urls: {
                "A1": "A1.mp3", "A2": "A2.mp3", "A3": "A3.mp3", "A4": "A4.mp3",
                "A5": "A5.mp3", "A6": "A6.mp3", "A7": "A7.mp3", "C1": "C1.mp3",
                "C2": "C2.mp3", "C3": "C3.mp3", "C4": "C4.mp3", "C5": "C5.mp3",
                "C6": "C6.mp3", "C7": "C7.mp3", "D#1": "Ds1.mp3", "D#2": "Ds2.mp3",
                "D#3": "Ds3.mp3", "D#4": "Ds4.mp3", "D#5": "Ds5.mp3", "D#6": "Ds6.mp3",
                "D#7": "Ds7.mp3", "F#1": "Fs1.mp3", "F#2": "Fs2.mp3", "F#3": "Fs3.mp3",
                "F#4": "Fs4.mp3", "F#5": "Fs5.mp3", "F#6": "Fs6.mp3", "F#7": "Fs7.mp3",
            },
            release: 1,
            baseUrl: "https://tonejs.github.io/audio/salamander/",
            onload: () => {
                isLoaded = true;
                if (onLoadCallback) onLoadCallback();
            }
        }).connect(reverb);
    })();

    return initPromise;
}

/**
 * 播放和弦（統一使用以 C3 為 0 的半音偏移 c3Offsets，與鋼琴圖示完全一致）
 */
export function playChord(root, c3Offsets, { includeBass = false, arpeggiate = false, duration = '2n', time = null, velocity = 0.85 } = {}) {
    if (!sampler || !isLoaded || !c3Offsets?.length) return;

    const now = time ?? Tone.now();
    const notes = c3Offsets.map(offset => Tone.Frequency('C3').transpose(offset).toNote());

    if (includeBass && root) {
        const bassNote = Tone.Frequency(root + '2').toNote();
        sampler.triggerAttackRelease(bassNote, duration, now, Math.min(0.65, velocity * 0.7));
    }

    if (arpeggiate) {
        notes.forEach((n, idx) => {
            sampler.triggerAttackRelease(n, duration, now + idx * 0.14, velocity);
        });
    } else {
        sampler.triggerAttackRelease(notes, duration, now, velocity);
    }
}

export function playBassNote(root, duration = '4n', time = null, velocity = 0.5) {
    if (!sampler || !isLoaded || !root) return;
    const bassNote = Tone.Frequency(root + '2').toNote();
    sampler.triggerAttackRelease(bassNote, duration, time ?? Tone.now(), velocity);
}

export function playSingleKey(c3Offset) {
    if (!sampler || !isLoaded) return;
    const note = Tone.Frequency('C3').transpose(c3Offset).toNote();
    sampler.triggerAttackRelease(note, '4n', Tone.now(), 0.85);
}

export function noteOn(midiNumber, velocity = 0.8) {
    if (!sampler || !isLoaded) return;
    const note = Tone.Frequency(midiNumber, 'midi').toNote();
    sampler.triggerAttack(note, Tone.now(), Math.max(0.15, Math.min(1, velocity)));
}

export function noteOff(midiNumber) {
    if (!sampler || !isLoaded) return;
    const note = Tone.Frequency(midiNumber, 'midi').toNote();
    sampler.triggerRelease(note, Tone.now());
}

export function playScale(c3Offsets) {
    if (!sampler || !isLoaded || !c3Offsets?.length) return;
    const now = Tone.now();
    c3Offsets.forEach((offset, idx) => {
        const note = Tone.Frequency('C4').transpose(offset).toNote();
        const isLast = idx === c3Offsets.length - 1;
        sampler.triggerAttackRelease(note, isLast ? '2n' : '8n', now + idx * 0.16, 0.8);
    });
}

export function playMetronomeClick(isDownbeat = false, time = null) {
    if (!metroSynth) return;
    const freq = isDownbeat ? 1046.5 : 783.99; // C6 on beat 1, G5 on beats 2-4
    metroSynth.triggerAttackRelease(freq, '32n', time ?? Tone.now(), isDownbeat ? 0.45 : 0.25);
}

export function setReverb(level) {
    if (reverb) reverb.wet.value = level;
}

export function setMute(isMuted) {
    Tone.getDestination().mute = isMuted;
}

export function getIsLoaded() {
    return isLoaded;
}

// js/core/audio-engine.js

let sampler = null;
let reverb = null;
let isLoaded = false;

/**
 * 初始化音訊引擎
 */
export async function initAudio(onLoadCallback) {
    if (sampler) return;

    // 啟動音訊上下文 (必須由使用者手勢觸發)
    await Tone.start();
    if (Tone.context.state !== 'running') {
        await Tone.context.resume();
    }

    // 1. 建立 Reverb (殘響)
    reverb = new Tone.Reverb({
        decay: 2.5,
        wet: 0.3
    }).toDestination();

    // 2. 建立 Sampler (鋼琴取樣)
    sampler = new Tone.Sampler({
        urls: {
            "A1": "A1.mp3",
            "A2": "A2.mp3",
            "A3": "A3.mp3",
            "A4": "A4.mp3",
            "A5": "A5.mp3",
            "A6": "A6.mp3",
            "A7": "A7.mp3",
            "C1": "C1.mp3",
            "C2": "C2.mp3",
            "C3": "C3.mp3",
            "C4": "C4.mp3",
            "C5": "C5.mp3",
            "C6": "C6.mp3",
            "C7": "C7.mp3",
            "D#1": "Ds1.mp3",
            "D#2": "Ds2.mp3",
            "D#3": "Ds3.mp3",
            "D#4": "Ds4.mp3",
            "D#5": "Ds5.mp3",
            "D#6": "Ds6.mp3",
            "D#7": "Ds7.mp3",
            "F#1": "Fs1.mp3",
            "F#2": "Fs2.mp3",
            "F#3": "Fs3.mp3",
            "F#4": "Fs4.mp3",
            "F#5": "Fs5.mp3",
            "F#6": "Fs6.mp3",
            "F#7": "Fs7.mp3",
        },
        release: 1,
        baseUrl: "https://tonejs.github.io/audio/salamander/",
        onload: () => {
            console.log("Piano samples loaded.");
            isLoaded = true;
            if (onLoadCallback) onLoadCallback();
        }
    }).connect(reverb);
}

/**
 * 播放一組音符
 */
export async function playNotes(notes, duration = "2n") {
    if (!sampler || !isLoaded) return;
    
    // 再次確保音訊上下文運作中
    if (Tone.context.state !== 'running') {
        await Tone.start();
        await Tone.context.resume();
    }

    sampler.triggerAttackRelease(notes, duration);
}

/**
 * 播放和弦 (基於根音與半音偏移)
 * @param {string} root - 根音 (e.g. 'C')
 * @param {Array} voicingOffsets - 半音偏移陣列 (e.g. [0, 4, 7, 10])
 * @param {number} baseOctave - 基礎八度 (預設為 3)
 */
export function playChord(root, voicingOffsets, baseOctave = 3) {
    // 轉換為 Tone.js 可辨識的音名
    const notes = voicingOffsets.map(offset => {
        // 使用 Tone.Frequency 來處理音高與八度
        return Tone.Frequency(root + baseOctave).transpose(offset).toNote();
    });
    
    playNotes(notes);
}

/**
 * 設定殘響強度
 * @param {number} level - 0 到 1 之間
 */
export function setReverb(level) {
    if (reverb) {
        reverb.wet.value = level;
    }
}

/**
 * 切換靜音
 */
export function setMute(isMuted) {
    Tone.Destination.mute = isMuted;
}

export function getIsLoaded() {
    return isLoaded;
}

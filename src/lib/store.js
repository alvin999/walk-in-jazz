import { writable, derived } from 'svelte/store';
import { SONGS } from './constants.js';
import { transposeChord, getTransposeDelta, isSharpKey } from './music-theory.js';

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

// Web MIDI 與 Wait Mode 狀態
export const waitMode = writable(true); // Wait Mode: 按對當前和弦自動跳下一個
export const strictOctave = writable(false); // false = 音名對即可，不限八度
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

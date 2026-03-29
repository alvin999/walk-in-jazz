import { writable } from 'svelte/store';

export const currentSong = writable(null);
export const currentKey = writable('C');
export const currentChordIdx = writable(-1);
export const isPlaying = writable(false);
export const bpm = writable(120);

// 當前和弦字串 (例如 "Dm7")
export const currentChord = writable(null);
export const currentBeat = writable(-1);
export const selectedVoicingIdx = writable(1); // 預設選中第一個可用的 Voicing
export const audioStatus = writable('請點擊畫面以啟動音效');
export const audioInitialized = writable(false);

import { get } from 'svelte/store';
import { currentSong, currentChordIdx, isPlaying, bpm, currentBeat, currentKey, selectedVoicingIdx } from './store.js';
import * as Audio from './audio-engine.js';
import { parseChord } from './music-theory.js';
import { VOICINGS, CTYPES } from './constants.js';

let timer = null;
let internalBeat = 0;

// 監聽播放狀態
isPlaying.subscribe(playing => {
    if (timer) clearInterval(timer);
    if (playing) {
        internalBeat = 0;
        currentBeat.set(0);
        triggerSound();
        startLoop();
    } else {
        currentBeat.set(-1);
    }
});

function startLoop() {
    const ms = 60000 / get(bpm);
    timer = setInterval(() => {
        tick();
    }, ms);
}

// 當 BPM 改變時重新啟動循環
bpm.subscribe(() => {
    if (get(isPlaying)) {
        if (timer) clearInterval(timer);
        startLoop();
    }
});

function tick() {
    internalBeat = (internalBeat + 1) % 4;
    currentBeat.set(internalBeat);

    // 每小節第一拍
    if (internalBeat === 0) {
        // 切換下一個和弦
        const song = get(currentSong);
        if (song) {
            const nextIdx = (get(currentChordIdx) + 1) % song.chords.length;
            currentChordIdx.set(nextIdx);
        }
        triggerSound();
    }
}

function triggerSound() {
    const song = get(currentSong);
    const idx = get(currentChordIdx);
    
    if (!song || idx < 0) return;
    
    const ch = song.chords[idx];
    const p = parseChord(ch);
    const ct = p ? CTYPES[p.type] : null;
    
    if (!ct) return;

    // 根據和弦類型過濾可用 Voicings
    const available = VOICINGS.filter(v => v.types.includes(p.type));
    if (available.length === 0) return;

    // 從 Store 取得當前選中的索引，若超出範圍則選第一個
    const selIdx = get(selectedVoicingIdx);
    const v = (selIdx >= 0 && selIdx < available.length) ? available[selIdx] : available[0];
    
    const built = v.build(p.root, ct);
    const offsets = built.notes.map(n => n.semi);
    
    Audio.playChord(p.root, offsets);
}



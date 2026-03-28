import { SONGS, CTYPES, SHARP_TO_FLAT_NICE, INTERVAL_NAMES, noteAt } from '../data/constants.js';
import { parseChord, formatCh, getDegreeLabel } from '../theory/music-theory.js';
import * as UI from '../ui/ui-engine.js';
import * as Audio from './audio-engine.js';
import { VOICINGS } from '../data/constants.js';

// STATE
export const state = {
    currentKey: 'C',
    progression: [],
    currentIdx: 0,
    isPlaying: false,
    bpm: 120,
    beat: 0,
    beatCount: 0,
    metroTimer: null,
    reharmMode: null,
    currentStyle: 'swing',
    selectedVoicingIdx: 0, // 預設第 0 個按法 (Shell)
    
    // Audio Settings
    playOnFirstBeat: true,
    reverbLevel: 0.3,
    isMuted: false,
    audioInitialized: false
};

// ═══════════════════════════════════
// INIT
// ═══════════════════════════════════
export function init() {
    // Key grid
    const kg = document.getElementById('keyGrid');
    const keyDisplay = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    const keyRaw = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    keyRaw.forEach((k, i) => {
        const b = document.createElement('button');
        b.className = 'key-btn' + (k === 'C' ? ' active' : '');
        b.textContent = keyDisplay[i];
        b.onclick = () => { 
            state.currentKey = k; 
            document.querySelectorAll('.key-btn').forEach(x => x.classList.remove('active')); 
            b.classList.add('active'); 
            if (state.progression.length) showChord(state.currentIdx);
        };
        kg.appendChild(b);
    });

    // Songs
    UI.renderSongList('bebopSongs', SONGS.bebop, loadSong);
    UI.renderSongList('bossaSongs', SONGS.bossa, loadSong);
    UI.renderSongList('practiceProgs', SONGS.practice, loadSong);

    // Rhythm
    UI.setRhythm('swing');

    // Tip
    UI.showPracticeTip();

    // Default
    loadSong(SONGS.bebop[0]);

    // Bind Global Controls
    window.togglePlay = togglePlay;
    window.prevChord = prevChord;
    window.nextChord = nextChord;
    window.setBpm = setBpm;
    window.toggleReharm = toggleReharm;
    window.setRhythm = (style) => { state.currentStyle = style; UI.setRhythm(style); };
    window.showPracticeTip = UI.showPracticeTip;

    // Bind Global Audio Controls
    window.toggleMute = toggleMute;
    window.setFirstBeat = setFirstBeat;
    window.setReverb = setReverb;

    // 全域點擊啟動音訊 (處理瀏覽器政策)
    window.addEventListener('mousedown', () => {
        if (!state.audioInitialized) {
            document.getElementById('audioStatus').textContent = '🎹 音色快遞中...';
            Audio.initAudio(() => {
                state.audioInitialized = true;
                document.getElementById('audioStatus').textContent = '🎷 準備就緒';
                setTimeout(() => { document.getElementById('audioStatus').textContent = ''; }, 3000);
            });
        }
    }, { once: true });
}

export function loadSong(song) {
    // Highlight (using event if exists, but since we call it from JS too, we handle carefully)
    document.querySelectorAll('.song-item').forEach(el => el.classList.remove('active'));
    // If called via click, the event currentTarget might be useful, but better to use data comparison or indices
    // For now, let's just find the title match if needed or just let the UI engine handle it if possible.
    // Simplifying: we'll use the title to highlight.
    document.querySelectorAll('.song-item').forEach(el => {
        if (el.querySelector('.song-title').textContent === song.title) el.classList.add('active');
    });

    state.progression = [...song.chords];
    state.currentIdx = 0;
    state.bpm = song.bpm;
    document.getElementById('bpmSlider').value = state.bpm;
    document.getElementById('bpmNum').textContent = state.bpm;

    UI.renderProgression(state, showChord);
    showChord(0, false); // Initialize song without sound to avoid startup noise
}

// 播放當前和弦發聲
export function triggerCurrentChordSound() {
    if (!state.audioInitialized) {
        Audio.initAudio(() => {
            state.audioInitialized = true;
            document.getElementById('audioStatus').textContent = '🎷 準備就緒';
            setTimeout(() => { document.getElementById('audioStatus').textContent = ''; }, 3000);
        });
        return; // 等待載入完成
    }

    const ch = state.progression[state.currentIdx];
    if (!ch) return;
    const p = parseChord(ch);
    const ct = CTYPES[p.type];
    if (!p || !ct) return;

    // 取得當前選擇的 Voicing
    const voicingDef = VOICINGS[state.selectedVoicingIdx];
    if (!voicingDef) return;

    const build = voicingDef.build(p.root, ct);
    const offsets = build.notes.map(n => n.semi);
    
    Audio.playChord(p.root, offsets);
}

export function showChord(idx, shouldPlay = true) {
    if (!state.progression.length) return;
    idx = ((idx % state.progression.length) + state.progression.length) % state.progression.length;
    state.currentIdx = idx;
    const ch = state.progression[idx];

    // Highlight prog
    document.querySelectorAll('.prog-chord-btn').forEach((b, i) => b.classList.toggle('current', i === idx));
    document.getElementById('chordCounterDisplay').textContent = `${idx + 1} / ${state.progression.length}`;

    // Update center UI
    const p = parseChord(ch);
    if (!p) return;
    const ct = CTYPES[p.type];
    
    if (!ct) { 
        document.getElementById('chordBig').innerHTML = formatCh(ch); 
        return; 
    }

    // Big name
    const rootNice = SHARP_TO_FLAT_NICE[p.root] || p.root;
    const typeParts = UI.formatTypeHTML(p.type);
    document.getElementById('chordBig').innerHTML = `<span>${rootNice}</span><span class="chord-type">${typeParts}</span>`;

    // Function + tension
    const fnColors = { tonic: 'badge-tonic', subdominant: 'badge-subdominant', dominant: 'badge-dominant' };
    const fnLabels = { tonic: 'TONIC', subdominant: 'SUB-DOM', dominant: 'DOMINANT' };
    const tensionDots = Array(10).fill(0).map((_, i) => `<div class="t-dot ${i < ct.tension ? (ct.tension >= 7 ? 'hot' : 'filled') : ''}"></div>`).join('');
    const degreeLabel = getDegreeLabel(p.root, state.currentKey, ct);

    document.getElementById('functionRow').innerHTML = `
        <div class="function-badge ${fnColors[ct.fn]}">${fnLabels[ct.fn]}</div>
        <div class="tension-dots">${tensionDots}</div>
        <div class="degree-label">${degreeLabel}</div>
    `;

    // Intervals
    document.getElementById('intervalsRow').innerHTML = ct.iv.map(i => {
        let cls = 'interval-chip';
        if (i === 0) cls += ' root';
        else if (i === 3 || i === 4) cls += ' third';
        else if (i === 10 || i === 11) cls += ' seventh';
        else cls += ' extension';
        const noteName = noteAt(p.root, i);
        const iName = INTERVAL_NAMES[i] || i + 'st';
        return `<span class="${cls}" title="${iName}">${noteName} <span style="opacity:0.5;font-size:8px">${iName}</span></span>`;
    }).join('');

    // Call UI engine parts
    UI.renderScale(p, ct);
    UI.renderReharm(state, ch, p, ct);
    UI.renderAlteredSuggestion(p, ct);
    UI.renderVoicings(state, ch, p, ct, (vIdx) => { 
        state.selectedVoicingIdx = vIdx; 
        triggerCurrentChordSound(); // 點選按法時發聲
    });

    if (shouldPlay) {
        triggerCurrentChordSound();
    }
}

// ═══════════════════════════════════
// REHARMONIZATION TOGGLE
// ═══════════════════════════════════
export function toggleReharm(mode) {
    if (state.reharmMode === mode) {
        state.reharmMode = null;
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('on'));
    } else {
        state.reharmMode = mode;
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('on'));
        const btn = document.getElementById('btn-' + mode);
        if (btn) btn.classList.add('on');
    }
    UI.renderProgression(state, showChord);
    if (state.progression.length) showChord(state.currentIdx);
}

// ═══════════════════════════════════
// PLAYBACK
// ═══════════════════════════════════
export function togglePlay() {
    state.isPlaying ? stopPlay() : startPlay();
}

export function startPlay() {
    if (!state.progression.length) return;
    state.isPlaying = true;
    document.getElementById('playBtn').textContent = '■ 停止';
    state.beat = 0; 
    state.beatCount = 0;
    
    // 第一次播放可能需要啟動音訊上下文
    if (!state.audioInitialized) {
        Audio.initAudio(() => {
            state.audioInitialized = true;
            document.getElementById('audioStatus').textContent = '🎷 準備就緒';
            setTimeout(() => { document.getElementById('audioStatus').textContent = ''; }, 3000);
            
            // 如果剛好在播放中，立刻補彈第一個音
            if (state.isPlaying && state.beat === 0) {
                triggerCurrentChordSound();
            }
        });
    }

    // 啟動時立刻彈奏第一個和弦 (如果已初始化)
    if (state.audioInitialized && state.playOnFirstBeat) {
        triggerCurrentChordSound();
    }

    tick();
}

export function stopPlay() {
    state.isPlaying = false;
    clearTimeout(state.metroTimer);
    document.getElementById('playBtn').textContent = '▶ 練習';
    document.querySelectorAll('.beat-pip').forEach(d => d.classList.remove('on'));
}

export function tick() {
    if (!state.isPlaying) return;
    const ms = 60000 / state.bpm;
    
    // 視覺回饋：當前拍點
    document.querySelectorAll('.beat-pip').forEach((d, i) => d.classList.toggle('on', i === state.beat));
    
    // 如果是第一拍，且設定要播，則發聲 (注意：第一小節的第一拍由 startPlay 處理或在此處理)
    // 為了精準，我們在 beatCount 為 0 的倍數（一小節開頭）且不是剛啟動時播放
    if (state.beat === 0 && state.beatCount > 0 && state.playOnFirstBeat) {
        triggerCurrentChordSound();
    }

    state.beat = (state.beat + 1) % 4;
    state.beatCount++;
    
    if (state.beatCount > 0 && state.beatCount % 4 === 0) {
        const next = (state.currentIdx + 1) % state.progression.length;
        showChord(next, false); // showChord 內部不自動播放，由 tick 控制第一拍發聲
        UI.renderProgression(state, showChord);
    }
    
    state.metroTimer = setTimeout(tick, ms);
}

// ═══════════════════════════════════
// AUDIO HANDLERS
// ═══════════════════════════════════
export function toggleMute() {
    state.isMuted = !state.isMuted;
    Audio.setMute(state.isMuted);
    document.getElementById('muteIcon').textContent = state.isMuted ? '🔇' : '🔊';
}

export function setFirstBeat(val) {
    state.playOnFirstBeat = val;
}

export function setReverb(val) {
    state.reverbLevel = val / 100;
    Audio.setReverb(state.reverbLevel);
}

export function prevChord() { if (state.progression.length) { showChord(state.currentIdx - 1); UI.renderProgression(state, showChord); } }
export function nextChord() { if (state.progression.length) { showChord(state.currentIdx + 1); UI.renderProgression(state, showChord); } }
export function setBpm(v) { state.bpm = parseInt(v); document.getElementById('bpmNum').textContent = v; }

// Launch
init();

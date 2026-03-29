<script>
    import { isPlaying, bpm, currentBeat, audioStatus, audioInitialized, currentChordIdx } from '../lib/store.js';
    import * as Audio from '../lib/audio-engine.js';
    import '../lib/playback-engine.js'; // 導入以啟動監聽器

    async function ensureAudio() {
        if (!$audioInitialized) {
            audioStatus.set('🎹 音色快遞中...');
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set('🎷 準備就緒');
                setTimeout(() => audioStatus.set(''), 3000);
            });
        }
    }

    async function handleTogglePlay() {
        await ensureAudio();
        isPlaying.update(p => !p);
    }

    function handleStop() {
        isPlaying.set(false);
    }

    function moveChord(dir) {
        currentChordIdx.update(i => i + dir);
    }

    function handleBpmInput(e) {
        bpm.set(parseInt(e.target.value));
    }
</script>

<div class="controls">
    <button class="btn btn-primary" on:click={handleTogglePlay}>
        {$isPlaying ? '■ 停止' : '▶ 練習'}
    </button>
    <button class="btn btn-ghost" on:click={() => moveChord(-1)}>← 前</button>
    <button class="btn btn-ghost" on:click={() => moveChord(1)}>後 →</button>
    <button class="btn btn-red" on:click={handleStop} style="padding:8px 10px;">■</button>

    <div class="beats">
        {#each [0, 1, 2, 3] as i}
            <div class="beat-pip" class:on={$currentBeat === i}></div>
        {/each}
    </div>

    <div class="bpm-wrap">
        <div>
            <div class="bpm-unit">BPM</div>
            <div class="bpm-num">{$bpm}</div>
        </div>
        <input type="range" min="40" max="240" value={$bpm} on:input={handleBpmInput}>
    </div>

    <div class="audio-settings">
        <div id="audioStatus" class="status-text">{$audioStatus}</div>
    </div>
</div>

<style>
    .controls {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 24px;
        background: var(--surface);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
    }

    .btn {
        font-family: 'DM Mono', monospace;
        font-size: var(--font-sm);
        letter-spacing: 1.5px;
        text-transform: uppercase;
        padding: 10px 20px;
        border: 1px solid;
        cursor: pointer;
        border-radius: 2px;
        transition: all 0.15s;
    }

    .btn-primary { background: var(--gold); color: #000; border-color: var(--gold); }
    .btn-ghost { background: transparent; border-color: var(--border); color: var(--text-mid); }
    .btn-red { background: transparent; border-color: rgba(224, 90, 90, 0.3); color: var(--red); }

    .beats { display: flex; gap: 6px; }
    .beat-pip { width: 8px; height: 8px; border-radius: 50%; background: var(--border); transition: all 0.1s; }
    .beat-pip.on { background: var(--gold); transform: scale(1.3); }
    .beat-pip:first-child.on { background: var(--red); }

    .bpm-wrap { display: flex; align-items: center; gap: 10px; margin-left: auto; }
    .bpm-num { font-family: 'Bebas Neue', sans-serif; font-size: 24px; color: var(--gold); min-width: 48px; text-align: right; }
    .bpm-unit { font-size: 10px; color: var(--text-dim); }

    input[type=range] { width: 80px; }

    .audio-settings { margin-left: 20px; border-left: 1px solid var(--border); padding-left: 20px; }
    .status-text { font-size: 11px; color: var(--gold-light); font-weight: 500; }

    @media (max-width: 767px) {
        .bpm-wrap { margin-left: 0; width: 100%; border-top: 1px solid var(--border); padding-top: 10px; }
        .audio-settings { margin-left: 0; border-left: none; width: 100%; }
    }
</style>

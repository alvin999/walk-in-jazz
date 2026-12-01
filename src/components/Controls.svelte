<script>
    import { onMount } from 'svelte';
    import {
        isPlaying, bpm, currentBeat, audioStatus, audioInitialized,
        currentChordIdx, activeChords, practiceMode, bassAccompaniment,
        metronomeEnabled, autoVoiceLeading, waitMode, strictOctave,
        midiAudioFeedback, midiSupported, midiConnected, midiDeviceName,
        midiError, goToChord
    } from '../lib/store.js';
    import * as Audio from '../lib/audio-engine.js';
    import { connectMidi, checkMidiSupport } from '../lib/midi-engine.js';
    import '../lib/playback-engine.js';

    export let onToggleDrawer = null;

    let midiSettingsOpen = false;

    onMount(() => {
        checkMidiSupport();
    });

    async function ensureAudio() {
        if (!$audioInitialized) {
            audioStatus.set('🎹 載入鋼琴音色...');
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set('🎷 音色就緒');
                setTimeout(() => audioStatus.set(''), 2500);
            });
        }
    }

    async function handleTogglePlay() {
        await ensureAudio();
        isPlaying.update(p => !p);
    }

    function moveChord(dir) {
        if ($activeChords.length === 0) return;
        goToChord($currentChordIdx + dir);
    }

    function handleBpmInput(e) {
        bpm.set(parseInt(e.target.value, 10));
    }

    function adjustBpm(delta) {
        bpm.update(v => Math.max(40, Math.min(220, v + delta)));
    }

    function dismissStatus() {
        midiError.set('');
        audioStatus.set('');
    }

    async function handleConnectMidi() {
        await ensureAudio();
        await connectMidi();
    }

    function handleKeydown(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.code === 'Space') {
            e.preventDefault();
            handleTogglePlay();
        } else if (e.code === 'ArrowLeft') {
            e.preventDefault();
            moveChord(-1);
        } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            moveChord(1);
        }
    }
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="controls">
    <div class="ctrl-group">
        {#if $practiceMode === 'focus' && onToggleDrawer}
            <button class="btn btn-ghost" on:click={() => onToggleDrawer('songs')} title="選擇曲目與調性">
                ☰ 曲目/調性
            </button>
        {/if}

        <button class="btn btn-primary" on:click={handleTogglePlay}>
            {$isPlaying ? '■ 停止' : '▶ 自動伴奏'}
        </button>
        <button class="btn btn-ghost" on:click={() => moveChord(-1)} aria-label="上一個和弦">←</button>
        <button class="btn btn-ghost" on:click={() => moveChord(1)} aria-label="下一個和弦">→</button>

        <div class="beats" title="節拍指示">
            {#each [0, 1, 2, 3] as i}
                <div class="beat-pip" class:on={$currentBeat === i}></div>
            {/each}
        </div>
    </div>

    <div class="ctrl-group">
        <div class="bpm-wrap">
            <button type="button" class="bpm-step" on:click={() => adjustBpm(-5)} aria-label="降低 5 BPM">-5</button>
            <div>
                <div class="bpm-unit">BPM</div>
                <div class="bpm-num">{$bpm}</div>
            </div>
            <button type="button" class="bpm-step" on:click={() => adjustBpm(5)} aria-label="增加 5 BPM">+5</button>
            <input type="range" min="40" max="220" value={$bpm} on:input={handleBpmInput} aria-label="BPM 速度">
        </div>
    </div>

    <div class="ctrl-group toggles">
        <button
            class="chip-btn"
            class:active={$midiConnected}
            class:warn={!$midiSupported}
            on:click={handleConnectMidi}
            title={$midiError || ($midiConnected ? `已連線：${$midiDeviceName}` : '連接 USB / 藍牙 MIDI 電鋼琴')}
        >
            {#if $midiConnected}
                🎹 {$midiDeviceName}
            {:else if !$midiSupported}
                🎹 MIDI 不支援
            {:else}
                🎹 連接電鋼琴
            {/if}
        </button>

        {#if $midiConnected}
            <div class="midi-popover-wrap">
                <button
                    type="button"
                    class="chip-btn"
                    class:active={$waitMode || midiSettingsOpen}
                    on:click={() => midiSettingsOpen = !midiSettingsOpen}
                    title="MIDI 等待模式、嚴格八度與發聲設定"
                >
                    ⚙ MIDI {$waitMode ? '· 等待ON' : ''}
                </button>
                {#if midiSettingsOpen}
                    <div class="midi-popover">
                        <label class="pop-row">
                            <input type="checkbox" bind:checked={$waitMode}>
                            <span>等待模式（按對自動跳下一和弦）</span>
                        </label>
                        <label class="pop-row">
                            <input type="checkbox" bind:checked={$strictOctave}>
                            <span>嚴格八度（需彈奏指定八度）</span>
                        </label>
                        <label class="pop-row">
                            <input type="checkbox" bind:checked={$midiAudioFeedback}>
                            <span>瀏覽器即時發聲（主控鍵盤用）</span>
                        </label>
                    </div>
                {/if}
            </div>
        {/if}

        <button
            class="chip-btn"
            class:active={$bassAccompaniment}
            on:click={() => bassAccompaniment.update(v => !v)}
            title="省略根音時自動補上低音 Bass 根音"
        >
            Bass 根音
        </button>

        <button
            class="chip-btn"
            class:active={$metronomeEnabled}
            on:click={() => metronomeEnabled.update(v => !v)}
            title="自動伴奏時播放輕柔節拍聲"
        >
            節拍音
        </button>

        <button
            class="chip-btn"
            class:active={$autoVoiceLeading}
            on:click={() => autoVoiceLeading.update(v => !v)}
            title="自動切換成移動距離最短的 Voicing"
        >
            自動順指
        </button>

        <div class="mode-segmented" role="group" aria-label="練習模式切換">
            <button
                type="button"
                class="seg-btn"
                class:active={$practiceMode === 'focus'}
                on:click={() => practiceMode.set('focus')}
                title="精簡版面，專注練習左手和弦"
            >
                和弦模式
            </button>
            <button
                type="button"
                class="seg-btn"
                class:active={$practiceMode === 'theory'}
                on:click={() => practiceMode.set('theory')}
                title="展開三欄：含建議音階鍵盤與進階樂理"
            >
                完整樂理
            </button>
        </div>
    </div>

    {#if $audioStatus || $midiError}
        <div class="status-text" class:is-error={!!$midiError}>
            <span>{$midiError || $audioStatus}</span>
            <button type="button" class="status-close" on:click={dismissStatus} aria-label="關閉訊息">✕</button>
        </div>
    {/if}
</div>

<style>
    .controls {
        display: flex;
        align-items: center;
        gap: 10px 14px;
        padding: 10px 20px;
        background: var(--surface);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
    }

    .ctrl-group {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }

    .toggles {
        margin-left: auto;
    }

    .btn {
        font-family: 'DM Mono', monospace;
        font-size: var(--font-sm);
        letter-spacing: 1px;
        padding: 8px 14px;
        min-height: 36px;
        border: 1px solid;
        cursor: pointer;
        border-radius: 3px;
        transition: all 0.15s;
        touch-action: manipulation;
    }

    .btn-primary { background: var(--gold); color: #000; border-color: var(--gold); font-weight: bold; }
    .btn-ghost { background: transparent; border-color: var(--border); color: var(--text-mid); }
    .btn-ghost:hover { border-color: var(--gold-dim); color: var(--text); }

    .chip-btn {
        font-family: 'DM Mono', monospace;
        font-size: 12px;
        padding: 6px 10px;
        min-height: 34px;
        border: 1px solid var(--border);
        background: var(--surface2);
        color: var(--text-dim);
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.15s;
        touch-action: manipulation;
    }

    .chip-btn.active {
        border-color: var(--gold);
        color: var(--gold);
        background: rgba(201, 168, 76, 0.12);
    }

    .chip-btn.warn {
        opacity: 0.65;
    }

    .mode-segmented {
        display: inline-flex;
        border: 1px solid var(--blue);
        border-radius: 4px;
        overflow: hidden;
    }
    .seg-btn {
        font-family: 'DM Mono', monospace;
        font-size: 12px;
        padding: 6px 10px;
        min-height: 32px;
        border: none;
        background: var(--surface2);
        color: var(--text-dim);
        cursor: pointer;
        transition: all 0.15s;
        touch-action: manipulation;
    }
    .seg-btn.active {
        background: rgba(90, 125, 154, 0.28);
        color: #cbe4f9;
        font-weight: bold;
    }

    .beats { display: flex; gap: 6px; padding: 0 4px; }
    .beat-pip { width: 9px; height: 9px; border-radius: 50%; background: var(--border); transition: all 0.1s; }
    .beat-pip.on { background: var(--gold); transform: scale(1.3); }
    .beat-pip:first-child.on { background: var(--red); }

    .bpm-wrap { display: flex; align-items: center; gap: 6px; }
    .bpm-step {
        font-family: 'DM Mono', monospace;
        font-size: 11px;
        padding: 4px 6px;
        background: var(--surface2);
        border: 1px solid var(--border);
        color: var(--text-mid);
        border-radius: 3px;
        cursor: pointer;
    }
    .bpm-step:hover { border-color: var(--gold); color: var(--gold); }
    .bpm-num { font-family: 'Bebas Neue', sans-serif; font-size: 22px; line-height: 1; color: var(--gold); min-width: 36px; text-align: right; }
    .bpm-unit { font-size: 10px; color: var(--text-dim); line-height: 1; }
    input[type=range] { width: 76px; accent-color: var(--gold); }

    .midi-popover-wrap { position: relative; }
    .midi-popover {
        position: absolute;
        top: calc(100% + 6px);
        right: 0;
        z-index: 80;
        background: var(--surface);
        border: 1px solid var(--gold-dim);
        border-radius: 6px;
        padding: 10px 12px;
        min-width: 240px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    .pop-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: var(--text);
        cursor: pointer;
    }
    .pop-row input { accent-color: var(--gold); }

    .status-text {
        width: 100%;
        font-size: 12px;
        color: var(--gold-light);
        padding-top: 2px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }
    .status-text.is-error {
        color: #fca5a5;
    }
    .status-close {
        background: transparent;
        border: 1px solid var(--border);
        color: var(--text-mid);
        font-size: 11px;
        padding: 1px 6px;
        border-radius: 3px;
        cursor: pointer;
    }

    @media (max-width: 900px) {
        .toggles { margin-left: 0; }
    }
</style>

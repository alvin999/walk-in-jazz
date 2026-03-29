<script>
    import { currentSong, currentKey, currentChordIdx, selectedVoicingIdx } from '../lib/store.js';
    import { CTYPES, INTERVAL_NAMES, VOICINGS, displayNote, ni } from '../lib/constants.js';
    import { parseChord, formatCh, getDegreeLabel } from '../lib/music-theory.js';
    import Piano from './Piano.svelte';
    import * as Audio from '../lib/audio-engine.js';

    // 響應式：計算當前和弦字串與解析數據
    $: chordStr = $currentSong?.chords[$currentChordIdx] || null;
    $: chordData = parseChord(chordStr);
    $: rootIdx = chordData ? ni(chordData.root) : 0;
    $: console.log('DEBUG: chordStr=', chordStr, 'chordData=', chordData, 'rootIdx=', rootIdx);
    $: ct = chordData ? CTYPES[chordData.type] : null;
    $: degreeLabel = chordData ? getDegreeLabel(chordData.root, $currentKey, ct) : '';
    $: preferSharps = chordData ? !['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'].includes(chordData.rawRoot) : false;

    // 響應式：計算可用 Voicings
    $: availableVoicings = chordData ? VOICINGS.filter(v => v.types.includes(chordData.type)) : [];

    function selectChord(idx) {
        currentChordIdx.set(idx);
        selectedVoicingIdx.set(0); // 切換和弦時自動重置 Voicing 選取到第一個
    }

    function getProcessedVoicing(v, root, rootIdx) {
        if (!v || !root) return null;
        const built = v.build(root, ct);
        const rawNotes = built.notes.map(n => ({
            ...n,
            absSemi: n.semi + rootIdx
        }));
        const maxSemi = Math.max(...rawNotes.map(n => n.absSemi));
        const shift = maxSemi > 23 ? -12 : 0;
        
        const displayNotes = rawNotes.map(n => ({
            ...n,
            semi: n.absSemi + shift,
            role: n.role === 'Root' ? 'R' : n.role,
            isBass: n.role === 'Root',
            is3th: n.role === '3rd',
            is7th: n.role === '7th'
        }));

        const audioOffsets = built.notes.map(n => n.semi + shift);
        
        return { displayNotes, audioOffsets, tip: built.tip };
    }

    function handleVoicingClick(idx, v) {
        selectedVoicingIdx.set(idx);
        if (chordData) {
            const processed = getProcessedVoicing(v, chordData.root, rootIdx);
            if (processed) {
                Audio.playChord(chordData.root, processed.audioOffsets);
            }
        }
    }
</script>

<div class="col-main">
    <!-- Chord big display -->
    <div class="chord-center">
        {#if chordStr}
            <div class="chord-big">
                {chordData.rawRoot.replace('#', '♯').replace('b', '♭')}<em class="chord-type">{chordData.type.replace('maj', 'M').replace('m7b5', 'm7♭5').replace('m7', 'm7')}</em>
            </div>
            <div class="chord-function-row">
                <span class="badge badge-{ct?.fn || 'tonic'}">{ct?.fn || 'Unknown'}</span>
                <div class="tension-dots">
                    {#each Array(10) as _, i}
                        <div class="t-dot" class:filled={i < (ct?.tension || 0)} class:hot={i >= 8 && i < (ct?.tension || 0)}></div>
                    {/each}
                </div>
                <span class="degree-label">{degreeLabel}</span>
            </div>
            <div class="intervals-row">
                {#each (ct?.iv || []) as iv}
                    <span class="interval-chip" class:root={iv === 0} class:third={iv === 3 || iv === 4} class:seventh={iv === 10 || iv === 11}>
                        {INTERVAL_NAMES[iv]}
                    </span>
                {/each}
            </div>
        {:else}
            <div class="empty-msg">選一個樂曲或練習開始</div>
        {/if}
    </div>

    <!-- Progression Strip -->
    <div class="prog-area">
        <div class="label-xs">
            和弦進行 <span style="opacity:0.5">— 點擊跳到該和弦</span>
        </div>
        <div class="prog-strip">
            {#if $currentSong}
                {#each $currentSong.chords as ch, i}
                    <button 
                        class="prog-chord-btn" 
                        class:current={$currentChordIdx === i}
                        on:click={() => selectChord(i)}
                    >
                        {formatCh(ch)}
                    </button>
                    {#if (i + 1) % 4 === 0 && i !== $currentSong.chords.length - 1}
                        <div class="bar-sep"></div>
                    {/if}
                {/each}
            {:else}
                <span class="empty-msg">← 選一首曲目開始</span>
            {/if}
        </div>
    </div>

    <!-- Voicing cards -->
    <div class="voicings-area">
        <div class="label-xs">左手 Voicings ← 選一個來練</div>
        {#if chordData}
            {#each availableVoicings as v, i (chordStr + i)}
                {@const processed = getProcessedVoicing(v, chordData.root, rootIdx)}
                {@const litNotes = processed.displayNotes}
                <div 
                    class="voicing-card" 
                    class:selected={$selectedVoicingIdx === i}
                    on:click={() => handleVoicingClick(i, v)}
                    on:keydown={(e) => e.key === 'Enter' && handleVoicingClick(i, v)}
                    role="button"
                    tabindex="0"
                >
                    {#if v.recommended}<div class="recommended-badge">★ 推薦</div>{/if}
                    <div class="voicing-header">
                        <span class="voicing-name">{v.name}</span>
                        <span class="voicing-level">{v.level}</span>
                    </div>
                    <div class="piano-wrap">
                        <Piano {litNotes} />
                        <div class="voicing-notes-list">
                            {#each processed.displayNotes as note}
                                <div class="note-row" class:is-bass={note.role === 'Root'} class:is-3th={note.role === '3rd'} class:is-7th={note.role === '7th'}>
                                    <span class="note-name-big">{displayNote((note.absSemi) % 12, preferSharps)}</span>
                                    <span class="note-role">{note.role}</span>
                                    <span class="note-finger">{note.finger}</span>
                                </div>
                            {/each}
                        </div>
                    </div>
                    {#if $selectedVoicingIdx === i}
                        <div class="voicing-tip">{@html processed.tip}</div>
                    {/if}
                </div>
            {/each}
        {:else}
            <div class="empty-msg">選一個和弦後，這裡會顯示左手按法</div>
        {/if}
    </div>
</div>

<style>
    .col-main {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .chord-center {
        padding: 24px;
        border-bottom: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.02);
    }

    .chord-big {
        font-family: 'DM Mono', monospace;
        font-size: 80px; /* 從 120px 縮小 */
        font-weight: 500;
        line-height: 1.1;
        color: var(--gold);
        letter-spacing: -2px;
    }

    .chord-type {
        font-size: 56px; /* 同步縮小 */
        font-weight: 300;
        font-style: normal;
        color: var(--text);
        margin-left: 2px;
    }

    .chord-function-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 12px;
    }

    .badge {
        font-size: 10px;
        letter-spacing: 1px;
        text-transform: uppercase;
        padding: 4px 10px;
        border-radius: 2px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .badge-tonic { color: var(--green); border-color: rgba(106, 154, 122, 0.3); }
    .badge-subdominant { color: var(--blue); border-color: rgba(90, 125, 154, 0.3); }
    .badge-dominant { color: var(--red); border-color: rgba(224, 90, 90, 0.3); }

    .tension-dots { display: flex; gap: 3px; }
    .t-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border); }
    .t-dot.filled { background: var(--gold); }
    .t-dot.hot { background: var(--red); }

    .intervals-row { display: flex; gap: 6px; margin-top: 16px; flex-wrap: wrap; }
    .interval-chip {
        font-size: var(--font-xs);
        padding: 4px 10px;
        border-radius: 14px;
        background: var(--surface2);
        color: var(--text-mid);
        border: 1px solid var(--border);
    }
    .interval-chip.root { background: var(--gold); color: #000; border-color: var(--gold); }
    .interval-chip.third { color: var(--red); border-color: rgba(224, 90, 90, 0.3); }
    .interval-chip.seventh { color: var(--blue); border-color: rgba(90, 125, 154, 0.3); }

    /* PROGRESSION */
    .prog-area { padding: 16px 24px; border-bottom: 1px solid var(--border); }
    .prog-strip { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
    .prog-chord-btn {
        background: var(--surface);
        border: 1px solid var(--border);
        color: var(--text);
        padding: 8px 12px;
        cursor: pointer;
        min-width: 64px;
        border-radius: 2px;
        font-family: 'DM Mono', monospace;
    }
    .prog-chord-btn.current {
        background: var(--gold);
        color: #000;
        border-color: var(--gold);
        box-shadow: 0 2px 8px rgba(201, 168, 76, 0.3);
    }
    .bar-sep { width: 1px; height: 24px; background: var(--border); margin: 0 8px; }

    /* VOICING AREA */
    .voicings-area { padding: 16px 24px; flex: 1; overflow-y: auto; }
    .voicing-card {
        background: var(--surface);
        border: 1px solid var(--border);
        padding: 16px;
        margin-bottom: 12px;
        cursor: pointer;
        position: relative;
    }
    .voicing-card.selected { border-color: var(--gold); background: rgba(201, 168, 76, 0.05); }
    .voicing-name { font-size: 14px; color: var(--text-mid); text-transform: uppercase; letter-spacing: 1px; }
    .voicing-level { font-size: 10px; padding: 2px 6px; background: var(--surface2); color: var(--text-dim); }
    .piano-wrap { display: flex; gap: 20px; align-items: flex-start; margin-top: 12px; }

    .note-row { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; }
    .note-name-big { font-family: 'Bebas Neue', sans-serif; font-size: 18px; color: var(--text); min-width: 32px; }
    .note-role { font-size: 10px; color: var(--text-dim); min-width: 48px; }
    .note-finger { width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 10px; }

    .recommended-badge {
        position: absolute; top: -1px; right: 12px; background: var(--gold); color: #000; font-size: 10px; padding: 2px 8px; border-radius: 0 0 4px 4px;
    }

    .voicing-tip { margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border); font-size: 13px; color: var(--text-dim); line-height: 1.6; }
    
    .label-xs {
        font-size: var(--font-xs);
        letter-spacing: 2px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 12px;
    }
    .empty-msg { color: var(--text-dim); font-style: italic; opacity: 0.6; }
</style>

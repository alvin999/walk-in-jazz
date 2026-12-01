<script>
    import {
        currentSong, currentKey, currentChordIdx, selectedVoicingIdx, selectedScaleIdx,
        activeChords, practiceMode, bassAccompaniment, lastVoicingNotes,
        audioInitialized, audioStatus, midiConnected, waitMode, midiMatchSuccess, goToChord
    } from '../lib/store.js';
    import { CTYPES, INTERVAL_NAMES, VOICINGS, displayNote } from '../lib/constants.js';
    import {
        parseChord, formatCh, getDegreeLabel, resolveVoicing,
        computeVoiceLeadingHint, isSharpKey,
        getRecommendedScales, resolveScaleNotes
    } from '../lib/music-theory.js';
    import Piano from './Piano.svelte';
    import PracticeBanner from './PracticeBanner.svelte';
    import * as Audio from '../lib/audio-engine.js';

    $: chords = $activeChords;
    $: chordStr = chords[$currentChordIdx] || null;
    $: nextChordIdx = chords.length > 0 ? ($currentChordIdx + 1) % chords.length : -1;
    $: nextChordStr = nextChordIdx >= 0 ? chords[nextChordIdx] : null;
    $: prevChordIdx = chords.length > 0 ? ($currentChordIdx - 1 + chords.length) % chords.length : -1;
    $: prevChordStr = prevChordIdx >= 0 && prevChordIdx !== $currentChordIdx ? chords[prevChordIdx] : null;

    $: chordData = parseChord(chordStr);
    $: ct = chordData ? CTYPES[chordData.type] : null;
    $: degreeLabel = chordData ? getDegreeLabel(chordData.root, $currentKey, ct) : '';
    $: preferSharps = isSharpKey($currentKey) || (chordData ? ['B', 'E', 'A', 'D', 'G', 'F#', 'C#'].includes(chordData.rawRoot) && !chordData.rawRoot.includes('b') : false);

    $: availableVoicings = chordData ? VOICINGS.filter(v => v.types.includes(chordData.type)) : [];
    $: activeVoicingIdx = ($selectedVoicingIdx >= 0 && $selectedVoicingIdx < availableVoicings.length) ? $selectedVoicingIdx : 0;
    $: activeVoicing = availableVoicings[activeVoicingIdx] || null;
    $: activeResolved = (activeVoicing && chordData && ct) ? resolveVoicing(activeVoicing, chordData.root, ct) : null;

    $: recommendedScales = chordData ? getRecommendedScales(chordData.type) : [];
    $: activeScaleIdx = ($selectedScaleIdx >= 0 && $selectedScaleIdx < recommendedScales.length) ? $selectedScaleIdx : 0;
    $: activeScale = recommendedScales[activeScaleIdx] || null;
    $: resolvedScale = (chordData && activeScale) ? resolveScaleNotes(chordData.root, activeScale.name, ct, preferSharps) : null;

    // 計算上一個和弦到當前和弦的順指提示（優先使用實際紀錄的上一個 Voicing，確保自動順指切換時提示正確）
    $: fallbackPrevNotes = (() => {
        if (!prevChordStr || !activeVoicing) return null;
        const pp = parseChord(prevChordStr);
        const pct = pp ? CTYPES[pp.type] : null;
        if (!pp || !pct) return null;
        const prevAvail = VOICINGS.filter(v => v.types.includes(pp.type));
        const matchV = prevAvail.find(v => v.name === activeVoicing.name) || prevAvail[0];
        return matchV ? resolveVoicing(matchV, pp.root, pct)?.displayNotes || null : null;
    })();

    $: prevNotesForHint = $lastVoicingNotes || fallbackPrevNotes;

    $: voiceLeadingHint = (prevNotesForHint && activeResolved)
        ? computeVoiceLeadingHint(prevNotesForHint, activeResolved.displayNotes, preferSharps)
        : '';

    async function ensureAudio() {
        if (!$audioInitialized) {
            audioStatus.set('🎹 載入鋼琴音色...');
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set('');
            });
        }
    }

    function selectChord(idx) {
        goToChord(idx);
    }

    async function playVoicing(resolved, arpeggiate = false) {
        if (!resolved || !chordData) return;
        await ensureAudio();
        const hasRoot = resolved.displayNotes.some(n => n.role === 'R');
        Audio.playChord(chordData.root, resolved.c3Offsets, {
            includeBass: $bassAccompaniment && !hasRoot,
            arpeggiate
        });
    }

    async function handleVoicingSelect(idx, resolved) {
        selectedVoicingIdx.set(idx);
        await playVoicing(resolved, false);
    }

    async function handleScaleSelect(idx) {
        selectedScaleIdx.set(idx);
        const sc = recommendedScales[idx];
        if (sc && chordData) {
            const res = resolveScaleNotes(chordData.root, sc.name, ct, preferSharps);
            if (res) {
                await ensureAudio();
                Audio.playScale(res.c3Offsets);
            }
        }
    }

    async function handlePlayCurrentScale() {
        if (!resolvedScale) return;
        await ensureAudio();
        Audio.playScale(resolvedScale.c3Offsets);
    }
</script>

<div class="col-main">
    <PracticeBanner />

    <!-- Chord big display + Next chord preview -->
    <div class="chord-center" class:midi-success={$midiMatchSuccess}>
        {#if chordStr && chordData}
            <div class="chord-top-grid">
                <div>
                    <div class="chord-big">
                        {chordData.rawRoot.replace('#', '♯').replace('b', '♭')}<em class="chord-type">{chordData.type.replace('maj', 'M').replace('m7b5', 'm7♭5')}</em>
                    </div>
                    <div class="chord-function-row">
                        <span class="badge badge-{ct?.fn || 'tonic'}">{ct?.fn || 'Unknown'}</span>
                        {#if $practiceMode === 'theory'}
                            <div class="tension-dots">
                                {#each Array(10) as _, i}
                                    <div class="t-dot" class:filled={i < (ct?.tension || 0)} class:hot={i >= 8 && i < (ct?.tension || 0)}></div>
                                {/each}
                            </div>
                        {/if}
                        <span class="degree-label">{degreeLabel}</span>
                        {#if $midiConnected && $waitMode}
                            <span class="midi-wait-badge">⏳ 等待彈奏中</span>
                        {/if}
                    </div>
                </div>

                {#if nextChordStr}
                    <button type="button" class="next-chord-box" on:click={() => selectChord(nextChordIdx)} title="點擊跳到下一個和弦">
                        <span class="next-label">NEXT →</span>
                        <span class="next-val">{formatCh(nextChordStr)}</span>
                    </button>
                {/if}
            </div>

            {#if $practiceMode === 'theory'}
                <div class="intervals-row">
                    {#each (ct?.iv || []) as iv}
                        <span class="interval-chip" class:root={iv === 0} class:third={iv === 3 || iv === 4} class:seventh={iv === 10 || iv === 11}>
                            {INTERVAL_NAMES[iv]}
                        </span>
                    {/each}
                </div>
            {/if}

            {#if voiceLeadingHint}
                <div class="vl-hint">
                    <span class="vl-tag">順指</span>
                    <span>{voiceLeadingHint}</span>
                </div>
            {/if}
        {:else}
            <div class="empty-msg">選一個樂曲或練習開始</div>
        {/if}
    </div>

    <!-- Progression Strip -->
    <div class="prog-area">
        <div class="label-xs">
            {$currentSong?.title || '和弦進行'} <span style="opacity:0.55">— 點擊小節跳轉</span>
        </div>
        <div class="prog-strip">
            {#if chords.length > 0}
                {#each chords as ch, i}
                    <button
                        class="prog-chord-btn"
                        class:current={$currentChordIdx === i}
                        on:click={() => selectChord(i)}
                    >
                        {formatCh(ch)}
                    </button>
                    {#if (i + 1) % 4 === 0 && i !== chords.length - 1}
                        <div class="bar-sep"></div>
                    {/if}
                {/each}
            {:else}
                <span class="empty-msg">← 選一首曲目開始</span>
            {/if}
        </div>
    </div>

    <!-- Voicing Area -->
    <div class="voicings-area">
        {#if chordData && activeResolved}
            {#if $practiceMode === 'focus'}
                <!-- 平板譜架專注舞台 -->
                <div class="focus-stage">
                    <div class="voicing-pills">
                        {#each availableVoicings as v, i}
                            <button
                                type="button"
                                class="v-pill"
                                class:active={activeVoicingIdx === i}
                                on:click={() => handleVoicingSelect(i, resolveVoicing(v, chordData.root, ct))}
                            >
                                {v.name}
                                {#if v.recommended}<span class="pill-star">★</span>{/if}
                            </button>
                        {/each}
                    </div>

                    <div class="focus-piano-card" class:midi-success={$midiMatchSuccess}>
                        <div class="focus-card-head">
                            <div>
                                <span class="voicing-name">{activeVoicing.name}</span>
                                <span class="voicing-level">{activeVoicing.level}</span>
                            </div>
                            <div class="audio-actions">
                                <button type="button" class="mini-btn" on:click={() => playVoicing(activeResolved, false)}>🔊 試聽</button>
                                <button type="button" class="mini-btn" on:click={() => playVoicing(activeResolved, true)}>🎵 琶音</button>
                            </div>
                        </div>

                        <Piano litNotes={activeResolved.displayNotes} large={true} />

                        <div class="focus-notes-strip">
                            {#each activeResolved.displayNotes as note}
                                <div class="focus-note-chip" class:is-3th={note.is3th} class:is-7th={note.is7th} class:is-bass={note.isBass}>
                                    <span class="fn-name">{displayNote(note.pitchClass, preferSharps)}</span>
                                    <span class="fn-role">{note.role}</span>
                                    <span class="fn-finger">{note.finger}指</span>
                                </div>
                            {/each}
                        </div>

                        <div class="piano-legend" aria-label="琴鍵顏色說明">
                            <span class="leg-item"><i class="dot dot-root"></i>根音 R</span>
                            <span class="leg-item"><i class="dot dot-3"></i>3rd 音</span>
                            <span class="leg-item"><i class="dot dot-7"></i>7th 音</span>
                            <span class="leg-item"><i class="dot dot-ext"></i>延伸/色彩音</span>
                        </div>

                        <div class="voicing-tip">{@html activeResolved.tip}</div>
                    </div>
                </div>
            {:else}
                <!-- 完整樂理模式：右手建議音階鍵盤 + 左手和弦 Voicing 鍵盤 -->
                {#if resolvedScale}
                    <div class="scale-keyboard-card">
                        <div class="scale-kb-head">
                            <div>
                                <span class="label-xs" style="margin:0;">右手建議音階鍵盤（{chordData.rawRoot.replace('#', '♯').replace('b', '♭')} {resolvedScale.scaleName}）</span>
                                <div class="scale-notes-inline">{resolvedScale.noteNames.join(' · ')}</div>
                            </div>
                            <div class="audio-actions">
                                <button type="button" class="mini-btn" on:click={handlePlayCurrentScale}>🎵 試聽音階</button>
                            </div>
                        </div>

                        <div class="scale-pill-row">
                            {#each recommendedScales as sc, idx}
                                <button
                                    type="button"
                                    class="scale-chip-btn"
                                    class:active={activeScaleIdx === idx}
                                    on:click={() => handleScaleSelect(idx)}
                                >
                                    {sc.primary ? '★ ' : ''}{sc.name}
                                </button>
                            {/each}
                        </div>

                        <Piano litNotes={resolvedScale.displayNotes} baseOctave={4} />
                    </div>
                {/if}

                <div class="label-xs">左手和弦 Voicings ← 點擊選用並試聽（可直接點擊琴鍵單音試聽）</div>
                {#each availableVoicings as v, i (chordStr + i)}
                    {@const resolved = resolveVoicing(v, chordData.root, ct)}
                    <div
                        class="voicing-card"
                        class:selected={activeVoicingIdx === i}
                        on:click={() => handleVoicingSelect(i, resolved)}
                        on:keydown={(e) => e.key === 'Enter' && handleVoicingSelect(i, resolved)}
                        role="button"
                        tabindex="0"
                    >
                        {#if v.recommended}<div class="recommended-badge">★ 推薦</div>{/if}
                        <div class="voicing-header">
                            <div>
                                <span class="voicing-name">{v.name}</span>
                                <span class="voicing-level">{v.level}</span>
                            </div>
                            <div class="audio-actions">
                                <button type="button" class="mini-btn" on:click|stopPropagation={() => playVoicing(resolved, false)}>🔊 試聽</button>
                                <button type="button" class="mini-btn" on:click|stopPropagation={() => playVoicing(resolved, true)}>🎵 琶音</button>
                            </div>
                        </div>
                        <div class="piano-wrap">
                            <Piano litNotes={resolved.displayNotes} />
                            <div class="voicing-notes-list">
                                {#each resolved.displayNotes as note}
                                    <div class="note-row" class:is-bass={note.isBass} class:is-3th={note.is3th} class:is-7th={note.is7th}>
                                        <span class="note-name-big">{displayNote(note.pitchClass, preferSharps)}</span>
                                        <span class="note-role">{note.role}</span>
                                        <span class="note-finger">{note.finger}</span>
                                    </div>
                                {/each}
                            </div>
                        </div>
                        {#if activeVoicingIdx === i}
                            <div class="voicing-tip">{@html resolved.tip}</div>
                        {/if}
                    </div>
                {/each}
            {/if}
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
        padding: 18px 24px;
        border-bottom: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.02);
        transition: background 0.2s, box-shadow 0.2s;
    }

    .chord-center.midi-success {
        background: rgba(74, 222, 128, 0.12);
        box-shadow: inset 0 0 0 2px #4ade80;
    }

    .chord-top-grid {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
    }

    .chord-big {
        font-family: 'DM Mono', monospace;
        font-size: 68px;
        font-weight: 500;
        line-height: 1.05;
        color: var(--gold);
        letter-spacing: -2px;
    }

    .chord-type {
        font-size: 46px;
        font-weight: 300;
        font-style: normal;
        color: var(--text);
        margin-left: 2px;
    }

    .next-chord-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        padding: 10px 16px;
        background: var(--surface2);
        border: 1px solid var(--border);
        border-radius: 6px;
        cursor: pointer;
        transition: border-color 0.15s;
    }
    .next-chord-box:hover { border-color: var(--gold-dim); }
    .next-label { font-size: 10px; letter-spacing: 2px; color: var(--text-dim); }
    .next-val { font-family: 'DM Mono', monospace; font-size: 26px; color: var(--text-mid); margin-top: 2px; }

    .chord-function-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
        flex-wrap: wrap;
    }

    .badge {
        font-size: 10px;
        letter-spacing: 1px;
        text-transform: uppercase;
        padding: 3px 9px;
        border-radius: 2px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .badge-tonic { color: var(--green); border-color: rgba(106, 154, 122, 0.3); }
    .badge-subdominant { color: var(--blue); border-color: rgba(90, 125, 154, 0.3); }
    .badge-dominant { color: var(--red); border-color: rgba(224, 90, 90, 0.3); }

    .degree-label { font-size: 13px; color: var(--text-mid); }
    .midi-wait-badge {
        font-size: 11px;
        color: #4ade80;
        background: rgba(74, 222, 128, 0.1);
        border: 1px solid rgba(74, 222, 128, 0.35);
        padding: 2px 8px;
        border-radius: 12px;
    }

    .tension-dots { display: flex; gap: 3px; }
    .t-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border); }
    .t-dot.filled { background: var(--gold); }
    .t-dot.hot { background: var(--red); }

    .intervals-row { display: flex; gap: 6px; margin-top: 12px; flex-wrap: wrap; }
    .interval-chip {
        font-size: var(--font-xs);
        padding: 3px 9px;
        border-radius: 14px;
        background: var(--surface2);
        color: var(--text-mid);
        border: 1px solid var(--border);
    }
    .interval-chip.root { background: var(--gold); color: #000; border-color: var(--gold); }
    .interval-chip.third { color: var(--red); border-color: rgba(224, 90, 90, 0.3); }
    .interval-chip.seventh { color: var(--blue); border-color: rgba(90, 125, 154, 0.3); }

    .vl-hint {
        margin-top: 12px;
        padding: 8px 12px;
        background: rgba(201, 168, 76, 0.08);
        border-left: 3px solid var(--gold);
        font-size: 13px;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .vl-tag {
        font-size: 10px;
        padding: 1px 6px;
        background: var(--gold);
        color: #000;
        border-radius: 2px;
        font-weight: bold;
        flex-shrink: 0;
    }

    .prog-area { padding: 12px 24px; border-bottom: 1px solid var(--border); }
    .prog-strip { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
    .prog-chord-btn {
        background: var(--surface);
        border: 1px solid var(--border);
        color: var(--text);
        padding: 7px 11px;
        cursor: pointer;
        min-width: 60px;
        border-radius: 3px;
        font-family: 'DM Mono', monospace;
        touch-action: manipulation;
    }
    .prog-chord-btn.current {
        background: var(--gold);
        color: #000;
        border-color: var(--gold);
        font-weight: bold;
        box-shadow: 0 2px 8px rgba(201, 168, 76, 0.3);
    }
    .bar-sep { width: 1px; height: 22px; background: var(--border); margin: 0 6px; }

    .voicings-area { padding: 16px 24px; flex: 1; }

    /* Focus Mode */
    .voicing-pills {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 14px;
    }
    .v-pill {
        font-family: 'DM Mono', monospace;
        font-size: 12px;
        padding: 7px 12px;
        border-radius: 18px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text-mid);
        cursor: pointer;
        touch-action: manipulation;
    }
    .v-pill.active {
        background: var(--gold);
        color: #000;
        border-color: var(--gold);
        font-weight: bold;
    }
    .pill-star { margin-left: 4px; }

    .focus-piano-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 18px 20px;
        transition: border-color 0.2s;
    }
    .focus-piano-card.midi-success {
        border-color: #4ade80;
    }
    .focus-card-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 10px;
    }

    .focus-notes-strip {
        display: flex;
        justify-content: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 12px;
    }
    .focus-note-chip {
        display: flex;
        align-items: baseline;
        gap: 6px;
        padding: 6px 14px;
        border-radius: 6px;
        background: var(--surface2);
        border: 1px solid var(--border);
    }
    .focus-note-chip.is-3th { border-color: var(--blue); }
    .focus-note-chip.is-7th { border-color: var(--green); }
    .focus-note-chip.is-bass { border-color: var(--gold); }
    .fn-name { font-family: 'Bebas Neue', sans-serif; font-size: 24px; color: var(--text); }
    .fn-role { font-size: 11px; color: var(--text-dim); }
    .fn-finger { font-size: 11px; color: var(--gold); }

    /* Theory Mode Cards */
    .voicing-card {
        background: var(--surface);
        border: 1px solid var(--border);
        padding: 16px;
        margin-bottom: 12px;
        cursor: pointer;
        position: relative;
        border-radius: 4px;
    }
    .voicing-card.selected { border-color: var(--gold); background: rgba(201, 168, 76, 0.05); }
    .voicing-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding-right: 60px; }
    .voicing-name { font-size: 14px; color: var(--text-mid); text-transform: uppercase; letter-spacing: 1px; }
    .voicing-level { font-size: 10px; padding: 2px 6px; background: var(--surface2); color: var(--text-dim); margin-left: 6px; }
    .piano-wrap { display: flex; gap: 20px; align-items: flex-start; margin-top: 12px; flex-wrap: wrap; }

    .audio-actions { display: flex; gap: 6px; }
    .mini-btn {
        font-family: 'DM Mono', monospace;
        font-size: 11px;
        padding: 4px 10px;
        background: var(--surface2);
        border: 1px solid var(--border);
        color: var(--text-mid);
        border-radius: 4px;
        cursor: pointer;
    }
    .mini-btn:hover { border-color: var(--gold); color: var(--gold); }

    .note-row { display: flex; gap: 10px; align-items: center; margin-bottom: 4px; }
    .note-name-big { font-family: 'Bebas Neue', sans-serif; font-size: 18px; color: var(--text); min-width: 32px; }
    .note-role { font-size: 10px; color: var(--text-dim); min-width: 48px; }
    .note-finger { width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 10px; }

    .recommended-badge {
        position: absolute; top: -1px; right: 12px; background: var(--gold); color: #000; font-size: 10px; padding: 2px 8px; border-radius: 0 0 4px 4px;
    }

    .voicing-tip { margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border); font-size: 13px; color: var(--text-dim); line-height: 1.6; }

    .scale-keyboard-card {
        background: rgba(90, 125, 154, 0.06);
        border: 1px solid rgba(90, 125, 154, 0.35);
        border-radius: 6px;
        padding: 14px 16px;
        margin-bottom: 18px;
    }
    .scale-kb-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 8px;
    }
    .scale-notes-inline {
        font-family: 'DM Mono', monospace;
        font-size: 13px;
        color: var(--gold);
        margin-top: 2px;
    }
    .scale-pill-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
    }
    .scale-chip-btn {
        font-family: 'DM Mono', monospace;
        font-size: 11px;
        padding: 4px 10px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: var(--surface2);
        color: var(--text-dim);
        cursor: pointer;
    }
    .scale-chip-btn.active {
        background: rgba(90, 125, 154, 0.3);
        border-color: var(--blue);
        color: #cbe4f9;
        font-weight: bold;
    }
    .label-xs {
        font-size: var(--font-xs);
        letter-spacing: 2px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 8px;
    }
    .empty-msg { color: var(--text-dim); font-style: italic; opacity: 0.6; }

    .piano-legend {
        display: flex;
        justify-content: center;
        gap: 14px;
        flex-wrap: wrap;
        margin-top: 10px;
        font-size: 11px;
        color: var(--text-dim);
    }
    .leg-item { display: inline-flex; align-items: center; gap: 5px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
    .dot-root { background: var(--gold); }
    .dot-3 { background: var(--blue); }
    .dot-7 { background: var(--green); }
    .dot-ext { background: var(--gold-light); opacity: 0.7; }

    @media (max-width: 600px) {
        .chord-big { font-size: 52px; }
        .chord-type { font-size: 36px; }
        .chord-center, .prog-area, .voicings-area { padding: 12px 14px; }
    }
</style>

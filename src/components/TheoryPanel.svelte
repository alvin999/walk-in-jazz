<script>
    import { activeChords, currentChordIdx, currentKey, selectedScaleIdx, audioInitialized, audioStatus, rhythmStyle } from '../lib/store.js';
    import { CTYPES, INTERVAL_NAMES, VOICINGS, noteAt } from '../lib/constants.js';
    import { parseChord, tritoneSub, getBackCycle, isDom, isSharpKey, getRecommendedScales, resolveScaleNotes, resolveVoicing } from '../lib/music-theory.js';
    import * as Audio from '../lib/audio-engine.js';

    $: chordStr = $activeChords[$currentChordIdx] || null;
    $: chordData = parseChord(chordStr);
    $: ct = chordData ? CTYPES[chordData.type] : null;
    $: preferSharps = isSharpKey($currentKey);
    $: canTritone = chordData ? isDom(chordData.type) : false;

    $: recommendedScales = chordData ? getRecommendedScales(chordData.type) : [];
    $: activeScaleIdx = ($selectedScaleIdx >= 0 && $selectedScaleIdx < recommendedScales.length) ? $selectedScaleIdx : 0;
    $: activeScale = recommendedScales[activeScaleIdx] || null;
    $: resolvedScale = (chordData && activeScale) ? resolveScaleNotes(chordData.root, activeScale.name, ct, preferSharps) : null;

    let reharmType = 'tritone';

    const rhythms = {
        swing: { name: 'Swing', pattern: '<span class="beat-strong">1</span> & <span class="beat-off">2</span> & <span class="beat-strong">3</span> & <span class="beat-off">4</span> & <br>強調 2, 4 拍與後半拍（伴奏同步切換）。' },
        bossa: { name: 'Bossa Nova', pattern: '<span class="beat-strong">1</span> . <span class="beat-off">&</span> 2 . <span class="beat-strong">3</span> . <span class="beat-off">&</span> 4 .<br>經典同步切分節奏（伴奏同步切換）。' },
        ballad: { name: 'Ballad', pattern: '<span class="beat-strong">1</span> . . . <span class="beat-strong">3</span> . . . <br>穩定溫暖的長音鋪底（伴奏同步切換）。' }
    };

    function formatToneChip(root, semi) {
        const ivName = INTERVAL_NAMES[semi] || `+${semi}`;
        const noteName = noteAt(root, semi, preferSharps);
        return `${ivName} (${noteName})`;
    }

    async function ensureAudio() {
        if (!$audioInitialized) {
            audioStatus.set('🎹 載入鋼琴音色...');
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set('');
            });
        }
    }

    async function previewChordByStr(chStr) {
        const p = parseChord(chStr);
        const typeDef = p ? CTYPES[p.type] : null;
        if (!p || !typeDef) return;
        const v = VOICINGS.find(item => item.types.includes(p.type)) || VOICINGS[0];
        const res = resolveVoicing(v, p.root, typeDef);
        if (!res) return;
        await ensureAudio();
        Audio.playChord(p.root, res.c3Offsets, { includeBass: true, duration: '2n' });
    }

    async function previewBackCycle(targetRoot) {
        const cycle = getBackCycle(targetRoot);
        const parts = cycle.split('→').map(s => s.trim());
        await ensureAudio();
        parts.forEach((ch, idx) => {
            setTimeout(() => {
                previewChordByStr(ch);
            }, idx * 650);
        });
    }
</script>

<div class="theory-panel">
    <!-- Recommended Scale Details (Selection is in MainView right-hand scale keyboard) -->
    <div class="sec">
        <div class="sec-title">音階解析與色彩音</div>
        {#if ct && chordData && resolvedScale}
            <div class="scale-box">
                <div class="scale-head">
                    <div class="scale-name">{chordData.rawRoot.replace('#', '♯').replace('b', '♭')} {resolvedScale.scaleName}</div>
                </div>
                <div class="scale-notes-line">{resolvedScale.noteNames.join(' · ')}</div>
                <p class="scale-desc">{resolvedScale.desc}</p>
            </div>

            <div class="avoid-note-row">
                {#each (ct.color || []) as c}
                    <span class="avoid-note avoid-color">Color: {formatToneChip(chordData.root, c)}</span>
                {/each}
                {#each (ct.avoid || []) as a}
                    <span class="avoid-note avoid-avoid">Avoid: {formatToneChip(chordData.root, a)}</span>
                {/each}
            </div>
        {:else}
            <div class="empty-msg">選一個和弦後顯示</div>
        {/if}
    </div>

    <!-- Reharmonization -->
    <div class="sec">
        <div class="sec-title">代理和弦</div>
        <div class="toggle-row">
            <button class="toggle-btn" class:on={reharmType === 'tritone'} on:click={() => reharmType = 'tritone'}>三全音代理</button>
            <button class="toggle-btn" class:on={reharmType === 'backcycle'} on:click={() => reharmType = 'backcycle'}>Back Cycle</button>
        </div>
        {#if chordStr && chordData}
            <div class="reharm-box">
                {#if reharmType === 'tritone'}
                    {#if canTritone}
                        {@const subChord = tritoneSub(chordStr)}
                        <div class="reharm-row">
                            <span class="reharm-label">Tritone Sub:</span>
                            <span class="reharm-new">{subChord}</span>
                            <button type="button" class="play-scale-btn" on:click={() => previewChordByStr(subChord)}>🔊 試聽</button>
                        </div>
                        <p class="reharm-why">將屬七和弦替換為距離三全音（6 半音）的屬和弦，兩者共享相同的 3rd 與 7th。</p>
                    {:else}
                        <p class="reharm-why">目前為 <strong>{chordData.type}</strong>，三全音代理主要用於屬七和弦（V7）。可點「Back Cycle」查看前置 ii-V。</p>
                    {/if}
                {:else}
                    <div class="reharm-row">
                        <span class="reharm-label">ii-V 擴展:</span>
                        <span class="reharm-new">{getBackCycle(chordData.root)}</span>
                        <button type="button" class="play-scale-btn" on:click={() => previewBackCycle(chordData.root)}>🔊 試聽</button>
                    </div>
                    <p class="reharm-why">在進入目標和弦前，先插入一組導向它的 ii-V 進行，增加聲部流動感。</p>
                {/if}
            </div>
        {:else}
            <div class="empty-msg">選一個樂曲後顯示</div>
        {/if}
    </div>

    <!-- Rhythm patterns -->
    <div class="sec">
        <div class="sec-title">伴奏節奏型（連動自動伴奏）</div>
        <div class="toggle-row">
            {#each Object.keys(rhythms) as r}
                <button class="toggle-btn" class:on={$rhythmStyle === r} on:click={() => rhythmStyle.set(r)}>{rhythms[r].name}</button>
            {/each}
        </div>
        <div class="rhythm-box">
            {@html rhythms[$rhythmStyle].pattern}
        </div>
    </div>

    <!-- Tip -->
    <div class="sec">
        <div class="sec-title">今日練習提示</div>
        <div class="practice-tip">
            {#if chordData}
                <strong>{chordData.type}</strong> 練習策略：<br>
                左手按穩 3rd 與 7th（和弦鍵盤），右手沿著上方音階鍵盤（音階鍵盤）即興句子。
            {:else}
                維持良好的 Voice Leading 是爵士伴奏的核心。
            {/if}
        </div>
    </div>
</div>

<style>
    .sec { margin-bottom: 24px; }
    .sec-title {
        font-size: var(--font-xs);
        letter-spacing: 2px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 12px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--border);
    }

    .scale-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
    .scale-box {
        background: rgba(255,255,255,0.03);
        border: 1px solid var(--border);
        border-radius: 4px;
        padding: 10px 12px;
        margin-bottom: 10px;
    }
    .scale-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
    .scale-name { font-family: 'DM Mono', monospace; color: var(--gold); font-size: 15px; font-weight: bold; }
    .play-scale-btn {
        font-family: 'DM Mono', monospace;
        font-size: 11px;
        padding: 3px 8px;
        background: var(--surface2);
        border: 1px solid var(--border);
        color: var(--text-mid);
        border-radius: 3px;
        cursor: pointer;
    }
    .play-scale-btn:hover { border-color: var(--gold); color: var(--gold); }
    .scale-notes-line { font-family: 'DM Mono', monospace; font-size: 13px; color: var(--text); margin-bottom: 6px; }
    .scale-desc { font-size: 12px; color: var(--text-dim); line-height: 1.5; }

    .avoid-note-row { display: flex; gap: 6px; flex-wrap: wrap; }
    .avoid-note { font-size: 11px; padding: 3px 8px; border-radius: 2px; border: 1px solid; }
    .avoid-color { color: var(--gold); background: rgba(201,168,76,0.1); border-color: rgba(201,168,76,0.3); }
    .avoid-avoid { color: var(--red); background: rgba(224,90,90,0.1); border-color: rgba(224,90,90,0.3); }

    .toggle-row { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
    .toggle-btn {
        font-size: 11px; padding: 6px 10px; border: 1px solid var(--border); background: transparent; color: var(--text-dim); cursor: pointer; border-radius: 2px;
    }
    .toggle-btn.on { background: var(--gold-dim); color: #fff; border-color: var(--gold); }

    .reharm-box { background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 12px; border-radius: 4px; }
    .reharm-row { margin-bottom: 8px; font-family: 'DM Mono', monospace; }
    .reharm-label { color: var(--text-dim); font-size: 11px; }
    .reharm-new { color: var(--red); font-weight: bold; margin-left:8px; }
    .reharm-why { font-size: 12px; color: var(--text-mid); line-height: 1.5; }

    .rhythm-box { background: var(--surface2); border: 1px solid var(--border); padding: 12px; font-size: 13px; color: var(--text-mid); line-height: 1.8; font-family: 'DM Mono', monospace; }
    :global(.beat-strong) { color: var(--text); font-weight: bold; }
    :global(.beat-off) { color: var(--gold); }

    .practice-tip { font-size: 13px; color: var(--text-mid); line-height: 1.6; border-left: 2px solid var(--gold-dim); padding-left: 12px; }
    .practice-tip strong { color: var(--gold); }

    .empty-msg { color: var(--text-dim); font-style: italic; opacity: 0.6; }
</style>

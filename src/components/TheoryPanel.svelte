<script>
    import { activeChords, currentChordIdx, currentKey } from '../lib/store.js';
    import { CTYPES, INTERVAL_NAMES, noteAt } from '../lib/constants.js';
    import { parseChord, tritoneSub, getBackCycle, isDom, isSharpKey } from '../lib/music-theory.js';

    $: chordStr = $activeChords[$currentChordIdx] || null;
    $: chordData = parseChord(chordStr);
    $: ct = chordData ? CTYPES[chordData.type] : null;
    $: preferSharps = isSharpKey($currentKey);
    $: canTritone = chordData ? isDom(chordData.type) : false;

    let reharmType = 'tritone';
    let rhythmType = 'swing';

    const rhythms = {
        swing: { name: 'Swing', pattern: '<span class="beat-strong">1</span> & <span class="beat-off">2</span> & <span class="beat-strong">3</span> & <span class="beat-off">4</span> & <br>強調 2, 4 拍與後半拍。' },
        bossa: { name: 'Bossa Nova', pattern: '<span class="beat-strong">1</span> . <span class="beat-off">&</span> 2 . <span class="beat-strong">3</span> . <span class="beat-off">&</span> 4 .<br>經典的同步切分節奏。' },
        ballad: { name: 'Ballad', pattern: '<span class="beat-strong">1</span> . . . <span class="beat-strong">3</span> . . . <br>穩定的四分音符鋪底。' }
    };

    function formatToneChip(root, semi) {
        const ivName = INTERVAL_NAMES[semi] || `+${semi}`;
        const noteName = noteAt(root, semi, preferSharps);
        return `${ivName} (${noteName})`;
    }
</script>

<div class="theory-panel">
    <!-- Scale -->
    <div class="sec">
        <div class="sec-title">音階 & 色彩音</div>
        {#if ct && chordData}
            <div class="scale-info">
                <div class="scale-name">{chordData.rawRoot.replace('#', '♯').replace('b', '♭')} {ct.scale}</div>
                <div class="avoid-note-row">
                    {#each (ct.color || []) as c}
                        <span class="avoid-note avoid-color">Color: {formatToneChip(chordData.root, c)}</span>
                    {/each}
                    {#each (ct.avoid || []) as a}
                        <span class="avoid-note avoid-avoid">Avoid: {formatToneChip(chordData.root, a)}</span>
                    {/each}
                </div>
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
                        <div class="reharm-row">
                            <span class="reharm-label">Tritone Sub:</span>
                            <span class="reharm-new">{tritoneSub(chordStr)}</span>
                        </div>
                        <p class="reharm-why">將屬七和弦替換為距離三全音（6 半音）的屬和弦，兩者共享相同的 3rd 與 7th。</p>
                    {:else}
                        <p class="reharm-why">目前為 <strong>{chordData.type}</strong>，三全音代理主要用於屬七和弦（V7）。可點「Back Cycle」查看前置 ii-V。</p>
                    {/if}
                {:else}
                    <div class="reharm-row">
                        <span class="reharm-label">ii-V 擴展:</span>
                        <span class="reharm-new">{getBackCycle(chordData.root)}</span>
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
        <div class="sec-title">節奏型提示</div>
        <div class="toggle-row">
            {#each Object.keys(rhythms) as r}
                <button class="toggle-btn" class:on={rhythmType === r} on:click={() => rhythmType = r}>{rhythms[r].name}</button>
            {/each}
        </div>
        <div class="rhythm-box">
            {@html rhythms[rhythmType].pattern}
        </div>
    </div>

    <!-- Tip -->
    <div class="sec">
        <div class="sec-title">今日練習提示</div>
        <div class="practice-tip">
            {#if chordData}
                <strong>{chordData.type}</strong> 練習策略：<br>
                先只彈 3rd 與 7th（Guide Tones）確認聲響，再逐步加入 9th 或 13th 色彩音。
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
        letter-spacing: 3px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 12px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--border);
    }

    .scale-name { font-family: 'DM Mono', monospace; color: var(--gold); font-size: 16px; margin-bottom: 8px; }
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

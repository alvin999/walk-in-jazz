<script>
    import { currentSong, currentKey, currentChordIdx } from '../lib/store.js';
    import { CTYPES } from '../lib/constants.js';
    import { parseChord, tritoneSub, getBackCycle } from '../lib/music-theory.js';

    $: chordStr = $currentSong?.chords[$currentChordIdx] || null;
    $: chordData = parseChord(chordStr);
    $: ct = chordData ? CTYPES[chordData.type] : null;

    let reharmType = 'tritone';
    let rhythmType = 'swing';

    const rhythms = {
        swing: { name: 'Swing', pattern: '<span class="beat-strong">1</span> & <span class="beat-off">2</span> & <span class="beat-strong">3</span> & <span class="beat-off">4</span> & <br>強調 2, 4 拍與後半拍。' },
        bossa: { name: 'Bossa Nova', pattern: '<span class="beat-strong">1</span> . <span class="beat-off">&</span> 2 . <span class="beat-strong">3</span> . <span class="beat-off">&</span> 4 .<br>經典的同步切分節奏。' },
        ballad: { name: 'Ballad', pattern: '<span class="beat-strong">1</span> . . . <span class="beat-strong">3</span> . . . <br>穩定的四分音符鋪底。' }
    };
</script>

<div class="theory-panel">
    <!-- Scale -->
    <div class="sec">
        <div class="sec-title">音階 & 色彩音</div>
        {#if ct}
            <div class="scale-info">
                <div class="scale-name">{ct.scale}</div>
                <div class="avoid-note-row">
                    {#each (ct.color || []) as c}
                        <span class="avoid-note avoid-color">Color: {c}</span>
                    {/each}
                    {#each (ct.avoid || []) as a}
                        <span class="avoid-note avoid-avoid">Avoid: {a}</span>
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
        {#if chordStr}
            <div class="reharm-box">
                {#if reharmType === 'tritone'}
                    <div class="reharm-row">
                        <span class="reharm-label">Tritone Sub:</span>
                        <span class="reharm-new">{tritoneSub(chordStr)}</span>
                    </div>
                    <p class="reharm-why">將 Dominant 7th 替換為三全音外的屬和弦，兩者共享相同的 3rd 與 7th。</p>
                {:else}
                    <div class="reharm-row">
                        <span class="reharm-label">ii-V 擴展:</span>
                        <span class="reharm-new">{getBackCycle(chordData.root)}</span>
                    </div>
                    <p class="reharm-why">在解決到目標和弦前，插入其對應的 ii-V 進行，增加聲部導引的豐富度。</p>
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
                嘗試在進入此和弦前使用 1/2 拍的低音趨近音 (Chromatic Approach)。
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
    .avoid-note-row { display: flex; gap: 4px; flex-wrap: wrap; }
    .avoid-note { font-size: 10px; padding: 2px 6px; border-radius: 2px; border: 1px solid; }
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

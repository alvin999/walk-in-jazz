<script>
    import { NOTES, SHARP_TO_FLAT_NICE, NOTE_NICE } from '../lib/constants.js';
    import { currentKey, currentSong } from '../lib/store.js';
    import { practiceProgress } from '../lib/practice-progress.js';

    const displayNote = (n) => SHARP_TO_FLAT_NICE[n] || NOTE_NICE(n);

    $: rounds = $practiceProgress.todayRounds || 0;
    $: goal = $practiceProgress.dailyGoal || 4;
    $: pct = Math.min(100, Math.round((rounds / goal) * 100));
    $: streak = $practiceProgress.streak || 0;
    $: keyCounts = $practiceProgress.keyCounts || {};
    $: masteredKeys = Object.values(keyCounts).filter(c => c > 0).length;
</script>

<div class="practice-banner">
    <div class="pb-left">
        <div class="pb-title">
            <span class="pb-badge">今日 5 分鐘</span>
            <span>{$currentSong?.title || '練習'}（{displayNote($currentKey)} 調）</span>
        </div>
        <div class="pb-progress-row">
            <div class="pb-bar">
                <div class="pb-fill" style="width: {pct}%"></div>
            </div>
            <span class="pb-count">
                {#if rounds >= goal}
                    ✅ 今日達標 ({rounds}/{goal} 遍)
                {:else}
                    進度 {rounds}/{goal} 遍
                {/if}
            </span>
            {#if streak > 0}
                <span class="pb-streak">🔥 {streak} 天</span>
            {/if}
        </div>
    </div>

    <div class="pb-keys" title="12 調熟練度（點擊可直接移調練習）">
        <div class="pb-keys-head">12 調點亮 {masteredKeys}/12</div>
        <div class="pb-key-grid">
            {#each NOTES as n}
                {@const cnt = keyCounts[n] || 0}
                <button
                    type="button"
                    class="pb-key-cell"
                    class:active={$currentKey === n}
                    class:lit={cnt >= 1}
                    class:mastered={cnt >= 3}
                    on:click={() => currentKey.set(n)}
                    title="{displayNote(n)} 調：已完成 {cnt} 遍"
                >
                    {displayNote(n)}
                </button>
            {/each}
        </div>
    </div>
</div>

<style>
    .practice-banner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 10px 24px;
        background: var(--surface);
        border-bottom: 1px solid var(--border);
        flex-wrap: wrap;
    }

    .pb-left {
        flex: 1;
        min-width: 220px;
    }

    .pb-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--text);
        margin-bottom: 6px;
    }

    .pb-badge {
        font-size: 10px;
        padding: 2px 7px;
        background: rgba(201, 168, 76, 0.16);
        color: var(--gold);
        border: 1px solid rgba(201, 168, 76, 0.4);
        border-radius: 3px;
        letter-spacing: 0.5px;
    }

    .pb-progress-row {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .pb-bar {
        flex: 1;
        max-width: 220px;
        height: 6px;
        background: var(--surface2);
        border-radius: 999px;
        overflow: hidden;
        border: 1px solid var(--border);
    }

    .pb-fill {
        height: 100%;
        background: var(--gold);
        transition: width 0.3s ease;
    }

    .pb-count {
        font-size: 11px;
        color: var(--text-mid);
    }

    .pb-streak {
        font-size: 11px;
        color: #f59e0b;
        font-weight: bold;
    }

    .pb-keys {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
    }

    .pb-keys-head {
        font-size: 10px;
        color: var(--text-dim);
        letter-spacing: 1px;
    }

    .pb-key-grid {
        display: grid;
        grid-template-columns: repeat(12, 1fr);
        gap: 3px;
    }

    .pb-key-cell {
        font-family: 'DM Mono', monospace;
        font-size: 10px;
        min-width: 24px;
        height: 22px;
        padding: 0 4px;
        border: 1px solid var(--border);
        background: var(--surface2);
        color: var(--text-dim);
        border-radius: 3px;
        cursor: pointer;
        transition: all 0.15s;
        touch-action: manipulation;
    }

    .pb-key-cell.lit {
        background: rgba(201, 168, 76, 0.22);
        border-color: var(--gold-dim);
        color: var(--gold);
    }

    .pb-key-cell.mastered {
        background: rgba(106, 154, 122, 0.28);
        border-color: var(--green);
        color: #9ae6b4;
    }

    .pb-key-cell.active {
        box-shadow: 0 0 0 1.5px var(--gold);
        color: var(--text);
        font-weight: bold;
    }

    @media (max-width: 720px) {
        .practice-banner { padding: 10px 14px; }
        .pb-keys { align-items: flex-start; width: 100%; }
        .pb-key-grid { grid-template-columns: repeat(6, 1fr); width: 100%; }
    }
</style>

<script>
    import { pressedMidiNotes, audioInitialized, audioStatus, strictOctave } from '../lib/store.js';
    import * as Audio from '../lib/audio-engine.js';

    export let litNotes = []; // [{ semi, pitchClass, role, finger, isBass, is3th, is7th, isAvoid }]
    export let interactive = true;
    export let large = false;
    export let baseOctave = 3; // 3 = C3..B4 (左手和弦), 4 = C4..B5 (右手音階)

    const WK_INDEX = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
    const BK_INFO = [
        { semi: 1, left: 18 }, { semi: 3, left: 44 }, { semi: 6, left: 96 }, { semi: 8, left: 122 }, { semi: 10, left: 148 },
        { semi: 13, left: 18 + 182 }, { semi: 15, left: 44 + 182 }, { semi: 18, left: 96 + 182 }, { semi: 20, left: 122 + 182 }, { semi: 22, left: 148 + 182 }
    ];

    // 使用響應式 Map 確保 litNotes 更新時，Svelte 模板能即時重繪每個琴鍵
    $: noteMap = new Map(litNotes.map(n => [n.semi, n]));
    $: targetPitchClasses = new Set(litNotes.map(n => n.pitchClass ?? (n.semi % 12)));
    $: targetSemis = new Set(litNotes.map(n => n.semi));

    function getMidiState(semi, pressed, strict, pitchClasses, semis) {
        if (!pressed || pressed.length === 0) return null;
        const midiForKey = 12 * (baseOctave + 1) + semi;
        const pcForKey = semi % 12;

        const isExactPressed = pressed.includes(midiForKey);
        const isPcPressed = !strict && pressed.some(m => (m % 12) === pcForKey);

        if (!isExactPressed && !isPcPressed) return null;

        const isCorrect = strict ? semis.has(semi) : pitchClasses.has(pcForKey);
        return isCorrect ? 'hit' : 'miss';
    }

    function playOffset(semi) {
        Audio.playSingleKey(semi + (baseOctave - 3) * 12);
    }

    async function handleKeyClick(semi, e) {
        if (!interactive) return;
        e.stopPropagation();
        if (!$audioInitialized) {
            audioStatus.set('🎹 載入鋼琴音色...');
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set('');
                playOffset(semi);
            });
        } else {
            playOffset(semi);
        }
    }
</script>

<div class="piano-container" class:large>
    <div class="piano-diagram">
        {#each WK_INDEX as semi, i}
            {@const note = noteMap.get(semi)}
            {@const midiState = getMidiState(semi, $pressedMidiNotes, $strictOctave, targetPitchClasses, targetSemis)}
            <button
                type="button"
                class="wk"
                style="left: {i * 26}px"
                class:lit={!!note}
                class:bass={note?.isBass}
                class:is-3th={note?.is3th}
                class:is-7th={note?.is7th}
                class:is-avoid={note?.isAvoid}
                class:midi-hit={midiState === 'hit'}
                class:midi-miss={midiState === 'miss'}
                on:click={(e) => handleKeyClick(semi, e)}
                aria-label="Piano key {semi}"
            >
                {#if note}
                    <div class="key-label" class:is-3th={note.is3th} class:is-7th={note.is7th}>
                        {note.role || ''}
                    </div>
                {/if}
                {#if midiState}
                    <div class="midi-dot" class:hit={midiState === 'hit'} class:miss={midiState === 'miss'}></div>
                {/if}
            </button>
        {/each}

        {#each BK_INFO as bk}
            {@const note = noteMap.get(bk.semi)}
            {@const midiState = getMidiState(bk.semi, $pressedMidiNotes, $strictOctave, targetPitchClasses, targetSemis)}
            <button
                type="button"
                class="bk"
                style="left: {bk.left}px"
                class:lit={!!note}
                class:bass={note?.isBass}
                class:is-3th={note?.is3th}
                class:is-7th={note?.is7th}
                class:is-avoid={note?.isAvoid}
                class:midi-hit={midiState === 'hit'}
                class:midi-miss={midiState === 'miss'}
                on:click={(e) => handleKeyClick(bk.semi, e)}
                aria-label="Piano black key {bk.semi}"
            >
                {#if note}
                    <div class="key-label type-bk" class:is-3th={note.is3th} class:is-7th={note.is7th}>
                        {note.role || ''}
                    </div>
                {/if}
                {#if midiState}
                    <div class="midi-dot" class:hit={midiState === 'hit'} class:miss={midiState === 'miss'}></div>
                {/if}
            </button>
        {/each}
    </div>
</div>

<style>
    .piano-container {
        width: 100%;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: thin;
        scrollbar-color: var(--border) transparent;
    }

    .piano-container.large {
        display: flex;
        justify-content: center;
        padding: 8px 0 14px;
    }

    .piano-container.large .piano-diagram {
        transform: scale(1.28);
        transform-origin: top center;
        margin-bottom: 24px;
    }

    @media (max-width: 520px) {
        .piano-container.large .piano-diagram {
            transform: scale(1.0);
            margin-bottom: 0;
        }
    }

    .piano-diagram {
        position: relative;
        height: 84px;
        width: 364px;
        flex-shrink: 0;
    }

    .wk, .bk {
        padding: 0;
        cursor: pointer;
        appearance: none;
    }

    .wk {
        position: absolute;
        top: 0;
        width: 26px;
        height: 84px;
        background: #ddd8cc;
        border: 1px solid #999;
        border-radius: 0 0 4px 4px;
        transition: background 0.15s, box-shadow 0.15s;
    }

    .wk:active { background: #c5bfb0; }

    .bk {
        position: absolute;
        top: 0;
        width: 16px;
        height: 52px;
        background: #1a1410;
        border: 1px solid #333;
        border-radius: 0 0 3px 3px;
        z-index: 10;
        transition: background 0.15s, box-shadow 0.15s;
    }

    .bk:active { background: #332a22; }

    .wk.lit {
        background: var(--gold-light) !important;
        border-color: #8b7335 !important;
    }

    .bk.lit {
        background: #b89438 !important;
        border: 1.5px solid #16120e !important;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .wk.bass {
        border-color: #8b7335 !important;
        box-shadow: inset 0 0 0 2px var(--gold);
    }

    .bk.bass {
        border: 1.5px solid #16120e !important;
        box-shadow: inset 0 0 0 2px var(--gold-light), 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .wk.lit.is-3th {
        background: var(--blue) !important;
        border-color: #3e5a72 !important;
    }

    .bk.lit.is-3th {
        background: var(--blue) !important;
        border: 1.5px solid #16120e !important;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .wk.lit.is-7th {
        background: var(--green) !important;
        border-color: #4b6a5a !important;
    }

    .bk.lit.is-7th {
        background: var(--green) !important;
        border: 1.5px solid #16120e !important;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .wk.lit.is-avoid {
        background: rgba(224, 90, 90, 0.35) !important;
        border-color: var(--red) !important;
    }

    .bk.lit.is-avoid {
        background: #a94444 !important;
        border: 1.5px solid #16120e !important;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
    }

    .wk.midi-hit, .bk.midi-hit {
        box-shadow: inset 0 0 0 3px #4ade80, 0 0 10px rgba(74, 222, 128, 0.7) !important;
    }

    .wk.midi-miss, .bk.midi-miss {
        box-shadow: inset 0 0 0 3px #f87171, 0 0 10px rgba(248, 113, 113, 0.7) !important;
    }

    .midi-dot {
        position: absolute;
        top: 6px;
        left: 50%;
        transform: translateX(-50%);
        width: 8px;
        height: 8px;
        border-radius: 50%;
        pointer-events: none;
    }
    .midi-dot.hit { background: #22c55e; border: 1px solid #fff; }
    .midi-dot.miss { background: #ef4444; border: 1px solid #fff; }

    .key-label {
        position: absolute;
        bottom: 4px;
        left: 50%;
        transform: translateX(-50%);
        width: 22px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-family: 'DM Mono', monospace;
        color: #111;
        white-space: nowrap;
        pointer-events: none;
        border-radius: 2px;
        font-weight: bold;
    }

    .key-label.type-bk {
        bottom: 10px;
        width: 14px;
        height: 14px;
        font-size: 8px;
    }

    .key-label.is-3th {
        color: #fff !important;
        background: rgba(62, 90, 114, 0.9);
    }

    .key-label.is-7th {
        color: #fff !important;
        background: rgba(75, 106, 90, 0.9);
    }

    .wk.bass .key-label, .bk.bass .key-label {
        background: var(--gold) !important;
        color: #000 !important;
    }
</style>

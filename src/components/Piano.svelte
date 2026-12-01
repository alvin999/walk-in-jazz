<script>
    import {
        pressedMidiNotes,
        audioInitialized,
        audioStatus,
        strictOctave,
    } from "../lib/store.js";
    import * as Audio from "../lib/audio-engine.js";

    export let litNotes = []; // [{ semi, pitchClass, role, finger, isBass, is3th, is7th, isAvoid }]
    export let interactive = true;
    export let large = false;
    export let baseOctave = 3; // 3 = C3..B4 (左手和弦), 4 = C4..B5 (右手音階)

    const WK_INDEX = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
    // 使用白鍵寬度倍率定義黑鍵位置，支援無 transform 的等比縮放
    const BK_INFO = [
        { semi: 1, ratio: 0.692 },
        { semi: 3, ratio: 1.692 },
        { semi: 6, ratio: 3.692 },
        { semi: 8, ratio: 4.692 },
        { semi: 10, ratio: 5.692 },
        { semi: 13, ratio: 7.692 },
        { semi: 15, ratio: 8.692 },
        { semi: 18, ratio: 10.692 },
        { semi: 20, ratio: 11.692 },
        { semi: 22, ratio: 12.692 },
    ];

    // 使用響應式 Map 確保 litNotes 更新時，Svelte 模板能即時重繪每個琴鍵
    $: noteMap = new Map(litNotes.map((n) => [n.semi, n]));
    $: targetPitchClasses = new Set(
        litNotes.map((n) => n.pitchClass ?? n.semi % 12),
    );
    $: targetSemis = new Set(litNotes.map((n) => n.semi));

    function getMidiState(semi, pressed, strict, pitchClasses, semis) {
        if (!pressed || pressed.length === 0) return null;
        const midiForKey = 12 * (baseOctave + 1) + semi;
        const pcForKey = semi % 12;

        const isExactPressed = pressed.includes(midiForKey);
        const isPcPressed = !strict && pressed.some((m) => m % 12 === pcForKey);

        if (!isExactPressed && !isPcPressed) return null;

        const isCorrect = strict ? semis.has(semi) : pitchClasses.has(pcForKey);
        return isCorrect ? "hit" : "miss";
    }

    function playOffset(semi) {
        Audio.playSingleKey(semi + (baseOctave - 3) * 12);
    }

    async function handleKeyClick(semi, e) {
        if (!interactive) return;
        e.stopPropagation();
        if (!$audioInitialized) {
            audioStatus.set("🎹 載入鋼琴音色...");
            await Audio.initAudio(() => {
                audioInitialized.set(true);
                audioStatus.set("");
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
            {@const midiState = getMidiState(
                semi,
                $pressedMidiNotes,
                $strictOctave,
                targetPitchClasses,
                targetSemis,
            )}
            <button
                type="button"
                class="wk"
                style="left: calc({i} * var(--wk-w))"
                class:lit={!!note}
                class:bass={note?.isBass}
                class:is-3th={note?.is3th}
                class:is-7th={note?.is7th}
                class:is-avoid={note?.isAvoid}
                class:midi-hit={midiState === "hit"}
                class:midi-miss={midiState === "miss"}
                on:click={(e) => handleKeyClick(semi, e)}
                aria-label="Piano key {semi}"
            >
                {#if semi === 0 || semi === 12}
                    <span class="octave-mark" class:has-note={!!note}>
                        C{semi === 0 ? baseOctave : baseOctave + 1}
                    </span>
                {/if}
                {#if note}
                    <div
                        class="key-label"
                        class:is-3th={note.is3th}
                        class:is-7th={note.is7th}
                    >
                        {note.role || ""}
                    </div>
                {/if}
                {#if midiState}
                    <div
                        class="midi-dot"
                        class:hit={midiState === "hit"}
                        class:miss={midiState === "miss"}
                    ></div>
                {/if}
            </button>
        {/each}

        {#each BK_INFO as bk}
            {@const note = noteMap.get(bk.semi)}
            {@const midiState = getMidiState(
                bk.semi,
                $pressedMidiNotes,
                $strictOctave,
                targetPitchClasses,
                targetSemis,
            )}
            <button
                type="button"
                class="bk"
                style="left: calc({bk.ratio} * var(--wk-w))"
                class:lit={!!note}
                class:bass={note?.isBass}
                class:is-3th={note?.is3th}
                class:is-7th={note?.is7th}
                class:is-avoid={note?.isAvoid}
                class:midi-hit={midiState === "hit"}
                class:midi-miss={midiState === "miss"}
                on:click={(e) => handleKeyClick(bk.semi, e)}
                aria-label="Piano black key {bk.semi}"
            >
                {#if note}
                    <div
                        class="key-label type-bk"
                        class:is-3th={note.is3th}
                        class:is-7th={note.is7th}
                    >
                        {note.role || ""}
                    </div>
                {/if}
                {#if midiState}
                    <div
                        class="midi-dot"
                        class:hit={midiState === "hit"}
                        class:miss={midiState === "miss"}
                    ></div>
                {/if}
            </button>
        {/each}
    </div>
</div>

<style>
    .piano-container {
        --wk-w: 26px;
        --wk-h: 84px;
        --bk-w: 16px;
        --bk-h: 52px;
        width: 100%;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: thin;
        scrollbar-color: var(--border) transparent;
    }

    .piano-container.large {
        --wk-w: 34px;
        --wk-h: 108px;
        --bk-w: 21px;
        --bk-h: 66px;
        display: flex;
        justify-content: safe center;
        padding: 8px 0 10px;
    }

    @media (max-width: 560px) {
        .piano-container.large {
            --wk-w: 26px;
            --wk-h: 88px;
            --bk-w: 16px;
            --bk-h: 54px;
        }
    }

    .piano-diagram {
        position: relative;
        height: var(--wk-h);
        width: calc(14 * var(--wk-w));
        flex-shrink: 0;
    }

    .wk,
    .bk {
        padding: 0;
        cursor: pointer;
        appearance: none;
    }

    .wk {
        position: absolute;
        top: 0;
        width: var(--wk-w);
        height: var(--wk-h);
        background: #ddd8cc;
        border: 1px solid #999;
        border-radius: 0 0 4px 4px;
        transition:
            background 0.15s,
            box-shadow 0.15s;
    }

    .wk:active {
        background: #c5bfb0;
    }

    .bk {
        position: absolute;
        top: 0;
        width: var(--bk-w);
        height: var(--bk-h);
        background: #1a1410;
        border: 1px solid #333;
        border-radius: 0 0 3px 3px;
        z-index: 10;
        transition:
            background 0.15s,
            box-shadow 0.15s;
    }

    .octave-mark {
        position: absolute;
        bottom: 4px;
        left: 50%;
        transform: translateX(-50%);
        font-family: "DM Mono", monospace;
        font-size: 9px;
        color: #6b6458;
        pointer-events: none;
        font-weight: 500;
    }
    .octave-mark.has-note {
        bottom: auto;
        top: 6px;
        color: rgba(17, 17, 17, 0.65);
    }

    .bk:active {
        background: #332a22;
    }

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
        box-shadow:
            inset 0 0 0 2px var(--gold-light),
            0 2px 5px rgba(0, 0, 0, 0.75);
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

    .wk.midi-hit,
    .bk.midi-hit {
        box-shadow:
            inset 0 0 0 3px #4ade80,
            0 0 10px rgba(74, 222, 128, 0.7) !important;
    }

    .wk.midi-miss,
    .bk.midi-miss {
        box-shadow:
            inset 0 0 0 3px #f87171,
            0 0 10px rgba(248, 113, 113, 0.7) !important;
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
    .midi-dot.hit {
        background: #22c55e;
        border: 1px solid #fff;
    }
    .midi-dot.miss {
        background: #ef4444;
        border: 1px solid #fff;
    }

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
        font-family: "DM Mono", monospace;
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

    .wk.bass .key-label,
    .bk.bass .key-label {
        background: var(--gold) !important;
        color: #000 !important;
    }
</style>

<script>
    import { NOTES, displayNote } from '../lib/constants.js';

    export let litNotes = []; // [{ semi, role, finger, isBass, is3th, is7th }]

    const WK_INDEX = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23]; // C D E F G A B (Oct 1 & 2)
    const BK_INFO = [
        // Octave 1
        { semi: 1, left: 18 },  // C#
        { semi: 3, left: 44 },  // D#
        { semi: 6, left: 96 },  // F#
        { semi: 8, left: 122 }, // G#
        { semi: 10, left: 148 },// A#
        // Octave 2 (Offset by 7 white keys = 7 * 26 = 182px)
        { semi: 13, left: 18+182 },  // C#
        { semi: 15, left: 44+182 },  // D#
        { semi: 18, left: 96+182 },  // F#
        { semi: 20, left: 122+182 }, // G#
        { semi: 22, left: 148+182 }  // A#
    ];

    function getNoteInfo(semi) {
        return litNotes.find(n => n.semi === semi);
    }
</script>

<div class="piano-container">
    <div class="piano-diagram">
    <!-- White Keys -->
    {#each WK_INDEX as semi, i}
        {@const note = getNoteInfo(semi)}
        <div 
            class="wk" 
            style="left: {i * 26}px"
            class:lit={!!note}
            class:bass={note?.isBass}
            class:is-3th={note?.is3th}
            class:is-7th={note?.is7th}
        >
            {#if note}
                <div class="key-label" class:is-3th={note.is3th} class:is-7th={note.is7th}>
                    {note.role || ''}
                </div>
            {/if}
        </div>
    {/each}

    <!-- Black Keys -->
    {#each BK_INFO as bk}
        {@const note = getNoteInfo(bk.semi)}
        <div 
            class="bk" 
            style="left: {bk.left}px"
            class:lit={!!note}
            class:bass={note?.isBass}
            class:is-3th={note?.is3th}
            class:is-7th={note?.is7th}
        >
            {#if note}
                <div class="key-label type-bk" class:is-3th={note.is3th} class:is-7th={note.is7th}>
                    {note.role || ''}
                </div>
            {/if}
        </div>
    {/each}
    </div>
</div>

<style>
    .piano-container {
        width: 100%;
        overflow-x: auto;
        padding-bottom: 8px; /* For scrollbar space */
        scrollbar-width: thin;
        scrollbar-color: var(--border) transparent;
    }

    .piano-container::-webkit-scrollbar {
        height: 4px;
    }
    .piano-container::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 4px;
    }

    .piano-diagram {
        position: relative;
        height: 80px;
        width: 364px; /* 14 * 26px */
        flex-shrink: 0;
    }

    /* White keys: C D E F G A B = 7 keys, each 26px wide */
    .wk {
        position: absolute;
        top: 0;
        width: 26px;
        height: 80px;
        background: #ddd8cc;
        border: 1px solid #999;
        border-radius: 0 0 4px 4px;
        transition: background 0.2s;
    }

    .bk {
        position: absolute;
        top: 0;
        width: 16px;
        height: 50px;
        background: #1a1410;
        border: 1px solid #333;
        border-radius: 0 0 3px 3px;
        z-index: 10; /* 提高黑鍵層級，確保高過所有白鍵 */
        transition: background 0.2s;
    }

    .wk.lit {
        background: var(--gold-light) !important;
        border-color: var(--gold) !important;
    }

    .bk.lit {
        background: var(--gold) !important;
        border-color: var(--gold-light) !important;
    }

    .wk.bass, .bk.bass {
        border-color: var(--gold) !important;
        box-shadow: inset 0 0 0 2px var(--gold);
        /* 移除這裡的 z-index，改為依據 wk/bk 本身的層級 */
    }

    /* 3th - Steal Blue */
    .wk.lit.is-3th, .bk.lit.is-3th {
        background: var(--blue) !important;
        border-color: #3e5a72 !important;
    }

    /* 7th - Forest Green */
    .wk.lit.is-7th, .bk.lit.is-7th {
        background: var(--green) !important;
        border-color: #4b6a5a !important;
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
        font-family: 'DM Mono', monospace;
        color: #111;
        white-space: nowrap;
        pointer-events: none;
        border-radius: 2px;
        font-weight: bold;
    }

    .key-label.type-bk {
        bottom: 12px;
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

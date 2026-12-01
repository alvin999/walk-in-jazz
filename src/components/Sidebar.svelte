<script>
    import { currentSong, currentKey, currentChordIdx, bpm, lastVoicingNotes } from '../lib/store.js';
    import { SONGS, KEY_OPTIONS, displayNote } from '../lib/constants.js';
    import { isSharpKey } from '../lib/music-theory.js';

    export let onSelectDone = null;

    const showKey = (n) => displayNote(n, isSharpKey(n));

    function selectSong(song) {
        currentSong.set(song);
        currentKey.set(song.key);
        bpm.set(song.bpm || 100);
        lastVoicingNotes.set(null);
        currentChordIdx.set(0);
        if (onSelectDone) onSelectDone();
    }

    function selectKey(key) {
        lastVoicingNotes.set(null);
        currentKey.set(key);
    }
</script>

<div class="sidebar">
    <!-- Key Selector -->
    <div class="sec">
        <div class="sec-title">
            調性移調 Key
            {#if $currentSong && $currentSong.key !== $currentKey}
                <span class="transpose-tag">原調 {showKey($currentSong.key)} → {showKey($currentKey)}</span>
            {/if}
        </div>
        <div class="key-grid">
            {#each KEY_OPTIONS as note}
                <button
                    class="key-btn"
                    class:active={$currentKey === note}
                    on:click={() => selectKey(note)}
                >
                    {showKey(note)}
                </button>
            {/each}
        </div>
    </div>

    <!-- Practice -->
    <div class="sec">
        <div class="sec-title">快速暖身練習</div>
        <div class="song-list">
            {#each SONGS.practice as song}
                <button
                    type="button"
                    class="song-item"
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-blue-note">PRACTICE</span>
                        <span>{song.desc}</span>
                    </div>
                </button>
            {/each}
        </div>
    </div>

    <!-- Bebop Songs -->
    <div class="sec">
        <div class="sec-title">Bebop 標準曲</div>
        <div class="song-list">
            {#each SONGS.bebop as song}
                <button
                    type="button"
                    class="song-item"
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-bebop">BEBOP</span>
                        <span>{song.desc}</span>
                    </div>
                </button>
            {/each}
        </div>
    </div>

    <!-- Bossa Nova -->
    <div class="sec">
        <div class="sec-title">Bossa Nova</div>
        <div class="song-list">
            {#each SONGS.bossa as song}
                <button
                    type="button"
                    class="song-item"
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-bossa">BOSSA</span>
                        <span>{song.desc}</span>
                    </div>
                </button>
            {/each}
        </div>
    </div>
</div>

<style>
    .sidebar { height: 100%; }
    .sec { margin-bottom: 24px; }
    .sec-title {
        font-size: var(--font-xs);
        letter-spacing: 2px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 12px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--border);
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .transpose-tag {
        color: var(--gold);
        font-size: 11px;
        letter-spacing: 0;
    }

    .key-grid {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 4px;
    }

    .key-btn {
        background: transparent;
        border: 1px solid var(--border);
        font-family: 'DM Mono', monospace;
        font-size: var(--font-sm);
        padding: 8px 4px;
        cursor: pointer;
        text-align: center;
        transition: all 0.15s;
        border-radius: 2px;
        color: var(--text-mid);
        touch-action: manipulation;
    }

    .key-btn:hover { background: var(--surface2); color: var(--text); }
    .key-btn.active { background: var(--gold); color: #000; border-color: var(--gold); font-weight: bold; }

    .song-list { display: flex; flex-direction: column; gap: 2px; }
    .song-item {
        width: 100%;
        text-align: left;
        background: transparent;
        border: none;
        padding: 10px 12px;
        cursor: pointer;
        border-radius: 2px;
        border-left: 3px solid transparent;
        transition: all 0.15s;
        touch-action: manipulation;
    }

    .song-item:hover { background: var(--paper2); border-left-color: var(--gold-light); }
    .song-item.active { background: var(--paper3); border-left-color: var(--gold); }

    .song-title {
        font-size: var(--font-md);
        font-family: 'DM Mono', monospace;
        color: var(--text);
        display: block;
    }

    .song-meta {
        font-size: var(--font-xs);
        color: var(--text-dim);
        letter-spacing: 0.5px;
        margin-top: 4px;
        display: flex;
        gap: 10px;
        align-items: center;
    }

    .tag {
        font-size: 9px;
        font-weight: bold;
        letter-spacing: 0.5px;
        padding: 1px 4px;
        border-radius: 2px;
        flex-shrink: 0;
    }

    .tag-bebop { color: var(--red); border: 1px solid rgba(224,90,90,0.3); }
    .tag-bossa { color: var(--blue); border: 1px solid rgba(90,125,154,0.3); }
    .tag-blue-note { color: var(--green); border: 1px solid rgba(106,154,122,0.3); }
</style>

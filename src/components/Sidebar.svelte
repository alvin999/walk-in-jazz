<script>
    import { currentSong, currentKey, currentChordIdx } from '../lib/store.js';
    import { SONGS, NOTES, SHARP_TO_FLAT_NICE, NOTE_NICE } from '../lib/constants.js';

    // 處理調性名稱顯示
    const displayNote = (n) => SHARP_TO_FLAT_NICE[n] || NOTE_NICE(n);

    function selectSong(song) {
        currentSong.set(song);
        currentChordIdx.set(0); // 重置為第一小節
    }

    function selectKey(key) {
        currentKey.set(key);
    }
</script>

<div class="sidebar">
    <!-- Key Selector -->
    <div class="sec">
        <div class="sec-title">調性 Key</div>
        <div class="key-grid">
            {#each NOTES as note}
                <button 
                    class="key-btn" 
                    class:active={$currentKey === note}
                    on:click={() => selectKey(note)}
                >
                    {displayNote(note)}
                </button>
            {/each}
        </div>
    </div>

    <!-- Bebop Songs -->
    <div class="sec">
        <div class="sec-title">Bebop 標準曲</div>
        <div class="song-list">
            {#each SONGS.bebop as song}
                <div 
                    class="song-item" 
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-bebop">BEBOP</span>
                        <span>{song.desc}</span>
                    </div>
                </div>
            {/each}
        </div>
    </div>

    <!-- Bossa Nova -->
    <div class="sec">
        <div class="sec-title">Bossa Nova</div>
        <div class="song-list">
            {#each SONGS.bossa as song}
                <div 
                    class="song-item" 
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-bossa">BOSSA</span>
                        <span>{song.desc}</span>
                    </div>
                </div>
            {/each}
        </div>
    </div>

    <!-- Practice -->
    <div class="sec">
        <div class="sec-title">練習進行</div>
        <div class="song-list">
            {#each SONGS.practice as song}
                <div 
                    class="song-item" 
                    class:active={$currentSong?.title === song.title}
                    on:click={() => selectSong(song)}
                >
                    <span class="song-title">{song.title}</span>
                    <div class="song-meta">
                        <span class="tag tag-blue-note">PRACTICE</span>
                        <span>{song.desc}</span>
                    </div>
                </div>
            {/each}
        </div>
    </div>
</div>

<style>
    .sidebar {
        height: 100%;
    }

    .sec {
        margin-bottom: 24px;
    }

    .sec-title {
        font-size: var(--font-xs);
        letter-spacing: 3px;
        text-transform: uppercase;
        color: var(--text-dim);
        margin-bottom: 12px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--border);
    }

    /* KEY SELECTOR */
    .key-grid {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 3px;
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
    }

    .key-btn:hover {
        background: var(--surface2);
        color: var(--text);
    }

    .key-btn.active {
        background: var(--gold);
        color: #000;
        border-color: var(--gold);
    }

    /* SONG LIST */
    .song-item {
        padding: 10px 12px;
        cursor: pointer;
        border-radius: 2px;
        border-left: 3px solid transparent;
        transition: all 0.15s;
        margin-bottom: 2px;
    }

    .song-item:hover {
        background: var(--paper2);
        border-left-color: var(--gold-light);
    }

    .song-item.active {
        background: var(--paper3);
        border-left-color: var(--gold);
    }

    .song-title {
        font-size: var(--font-md);
        font-family: 'DM Mono', monospace;
        color: var(--text);
        display: block;
    }

    .song-meta {
        font-size: var(--font-xs);
        color: var(--text-dim);
        letter-spacing: 1px;
        margin-top: 4px;
        display: flex;
        gap: 12px;
        align-items: center;
    }

    .tag {
        font-size: 9px;
        font-weight: bold;
        letter-spacing: 0.5px;
        padding: 1px 4px;
        border-radius: 2px;
    }

    .tag-bebop { color: var(--red); border: 1px solid rgba(224,90,90,0.3); }
    .tag-bossa { color: var(--blue); border: 1px solid rgba(90,125,154,0.3); }
    .tag-blue-note { color: var(--green); border: 1px solid rgba(106,154,122,0.3); }
</style>

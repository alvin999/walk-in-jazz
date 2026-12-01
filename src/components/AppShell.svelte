<script>
    import Controls from './Controls.svelte';
    import Sidebar from './Sidebar.svelte';
    import MainView from './MainView.svelte';
    import TheoryPanel from './TheoryPanel.svelte';
    import { practiceMode } from '../lib/store.js';

    let drawerOpen = false;

    function toggleDrawer() {
        drawerOpen = !drawerOpen;
    }

    function closeDrawer() {
        drawerOpen = false;
    }

    function handleWindowKeydown(e) {
        if (e.key === 'Escape' && drawerOpen) {
            closeDrawer();
        }
    }
</script>

<svelte:window on:keydown={handleWindowKeydown} />

<div class="shell">
    <Controls onToggleDrawer={toggleDrawer} />

    {#if $practiceMode === 'focus'}
        <div class="focus-layout">
            <MainView />
        </div>

        {#if drawerOpen}
            <div class="drawer-backdrop" on:click={closeDrawer} role="presentation">
                <div class="drawer-panel" on:click|stopPropagation role="dialog" aria-label="曲目與調性選單">
                    <div class="drawer-head">
                        <span>曲目與調性</span>
                        <button type="button" class="drawer-close" on:click={closeDrawer}>✕</button>
                    </div>
                    <Sidebar onSelectDone={closeDrawer} />
                </div>
            </div>
        {/if}
    {:else}
        <div class="app">
            <div class="col side-col">
                <Sidebar />
            </div>
            <div class="col main-col">
                <MainView />
            </div>
            <div class="col theory-col">
                <TheoryPanel />
            </div>
        </div>
    {/if}
</div>

<style>
    .shell {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
    }

    .focus-layout {
        flex: 1;
        max-width: 960px;
        width: 100%;
        margin: 0 auto;
    }

    .drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.65);
        z-index: 100;
        display: flex;
    }

    .drawer-panel {
        width: min(360px, 88vw);
        height: 100%;
        background: var(--surface);
        border-right: 1px solid var(--border);
        padding: 16px;
        overflow-y: auto;
    }

    .drawer-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 14px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border);
        color: var(--gold);
        font-size: 14px;
        letter-spacing: 1px;
    }

    .drawer-close {
        background: transparent;
        border: 1px solid var(--border);
        color: var(--text-mid);
        width: 30px;
        height: 30px;
        border-radius: 4px;
        cursor: pointer;
    }

    .app {
        display: grid;
        grid-template-columns: 300px 1fr 320px;
        flex: 1;
        overflow: hidden;
    }

    .col {
        border-right: 1px solid var(--border);
        overflow-y: auto;
        padding: 16px;
    }

    .col:last-child {
        border-right: none;
    }

    .main-col {
        padding: 0;
    }

    @media screen and (max-width: 1023px) {
        .app {
            display: flex;
            flex-direction: column;
            overflow-y: visible;
        }
        .col {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid var(--border);
            height: auto;
            overflow-y: visible;
        }
        .main-col {
            order: -1;
        }
    }
</style>

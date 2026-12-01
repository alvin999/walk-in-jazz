import { writable } from 'svelte/store';

const STORAGE_KEY = 'walk-in-jazz:progress-v1';

function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function getYesterdayStr() {
    const d = new Date(Date.now() - 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function createDefaultState() {
    return {
        date: getTodayStr(),
        todayRounds: 0,
        dailyGoal: 4,
        streak: 0,
        lastActiveDate: null,
        keyCounts: {}
    };
}

function loadState() {
    if (typeof window === 'undefined' || !window.localStorage) {
        return createDefaultState();
    }
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const today = getTodayStr();
        const yesterday = getYesterdayStr();

        if (parsed.date !== today) {
            const keepStreak = parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today;
            return {
                ...createDefaultState(),
                streak: keepStreak ? (parsed.streak || 0) : 0,
                lastActiveDate: parsed.lastActiveDate || null,
                keyCounts: parsed.keyCounts || {}
            };
        }
        return { ...createDefaultState(), ...parsed };
    } catch {
        return createDefaultState();
    }
}

function saveState(state) {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // 忽略無痕模式或容量限制錯誤
    }
}

export const practiceProgress = writable(loadState());

export function recordRoundComplete(key) {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();

    practiceProgress.update(curr => {
        const isNewDay = curr.date !== today;
        const baseRounds = isNewDay ? 0 : curr.todayRounds;
        const nextRounds = baseRounds + 1;

        let nextStreak = curr.streak || 0;
        if (curr.lastActiveDate !== today) {
            nextStreak = curr.lastActiveDate === yesterday ? nextStreak + 1 : 1;
        }

        const nextKeyCounts = { ...(curr.keyCounts || {}) };
        if (key) {
            nextKeyCounts[key] = (nextKeyCounts[key] || 0) + 1;
        }

        const updated = {
            ...curr,
            date: today,
            todayRounds: nextRounds,
            streak: nextStreak,
            lastActiveDate: today,
            keyCounts: nextKeyCounts
        };
        saveState(updated);
        return updated;
    });
}

import { writable } from 'svelte/store';
import { normalizeKeyName } from './constants.js';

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

function normalizeKeyCounts(rawCounts) {
    if (!rawCounts || typeof rawCounts !== 'object') return {};
    const normalized = {};
    for (const [k, v] of Object.entries(rawCounts)) {
        const nk = normalizeKeyName(k);
        normalized[nk] = (normalized[nk] || 0) + (Number(v) || 0);
    }
    return normalized;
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
        const normalizedCounts = normalizeKeyCounts(parsed.keyCounts);

        if (parsed.date !== today) {
            const keepStreak = parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today;
            return {
                ...createDefaultState(),
                dailyGoal: parsed.dailyGoal || 4,
                streak: keepStreak ? (parsed.streak || 0) : 0,
                lastActiveDate: parsed.lastActiveDate || null,
                keyCounts: normalizedCounts
            };
        }
        return { ...createDefaultState(), ...parsed, keyCounts: normalizedCounts };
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

export function setDailyGoal(goal) {
    const validGoal = Math.max(1, Math.min(24, Number(goal) || 4));
    practiceProgress.update(curr => {
        const updated = { ...curr, dailyGoal: validGoal };
        saveState(updated);
        return updated;
    });
}

export function resetProgress() {
    const fresh = createDefaultState();
    saveState(fresh);
    practiceProgress.set(fresh);
}

export function recordRoundComplete(key) {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();
    const normKey = key ? normalizeKeyName(key) : null;

    practiceProgress.update(curr => {
        const isNewDay = curr.date !== today;
        const baseRounds = isNewDay ? 0 : curr.todayRounds;
        const nextRounds = baseRounds + 1;

        let nextStreak = curr.streak || 0;
        if (curr.lastActiveDate !== today) {
            nextStreak = curr.lastActiveDate === yesterday ? nextStreak + 1 : 1;
        }

        const nextKeyCounts = { ...(curr.keyCounts || {}) };
        if (normKey) {
            nextKeyCounts[normKey] = (nextKeyCounts[normKey] || 0) + 1;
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

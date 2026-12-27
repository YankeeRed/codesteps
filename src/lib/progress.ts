import { findPractice, stops, units } from '../content';

export const MAX_HEARTS = 5;
export const HEART_MS = 20 * 60 * 1000;
export const GOALS = [15, 30, 60];

export type Progress = {
  v: 1;
  started: boolean;
  goal: number;
  sound: boolean;
  xp: number;
  /** XP earned per local day, keyed YYYY-MM-DD. */
  days: Record<string, number>;
  /** Lesson id → best share of exercises right first time, 0 to 1. */
  done: Record<string, number>;
  /** Units opened early by the learner. */
  opened: string[];
  hearts: number;
  /** When the current refill started. */
  heartsAt: number;
  /** Exercise ids to review. */
  missed: string[];
};

export const fresh = (): Progress => ({
  v: 1, started: false, goal: 30, sound: true, xp: 0, days: {}, done: {}, opened: [], hearts: MAX_HEARTS, heartsAt: 0, missed: [],
});

const KEY = 'codesteps';

export function parse(raw: string | null): Progress {
  try {
    const p = JSON.parse(raw ?? 'null');
    if (p?.v !== 1) return fresh();
    const merged: Progress = { ...fresh(), ...p };
    // Lessons can change between versions, so drop reviews that no longer exist.
    merged.missed = merged.missed.filter(id => findPractice(id));
    return merged;
  } catch {
    return fresh();
  }
}
export const load = () => { try { return parse(localStorage.getItem(KEY)); } catch { return fresh(); } };
export const save = (p: Progress) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ } };

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysAgo = (now: Date, n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);

/** Consecutive days with XP. Today not being done yet does not break it. */
export function streak(p: Progress, now = new Date()): number {
  let n = 0;
  for (let i = p.days[dayKey(now)] ? 0 : 1; p.days[dayKey(daysAgo(now, i))]; i++) n++;
  return n;
}

export const heartsNow = (p: Progress, now = Date.now()) =>
  Math.min(MAX_HEARTS, p.hearts + Math.max(0, Math.floor((now - p.heartsAt) / HEART_MS)));

export const nextHeartMs = (p: Progress, now = Date.now()) => HEART_MS - (Math.max(0, now - p.heartsAt) % HEART_MS);

export function loseHeart(p: Progress, now = Date.now()): Progress {
  const have = heartsNow(p, now);
  // Keep a refill that is already under way; start a new one from full.
  const heartsAt = have === MAX_HEARTS ? now : now - (HEART_MS - nextHeartMs(p, now));
  return { ...p, hearts: Math.max(0, have - 1), heartsAt };
}

export function gainHeart(p: Progress, now = Date.now()): Progress {
  const have = heartsNow(p, now);
  return { ...p, hearts: Math.min(MAX_HEARTS, have + 1), heartsAt: now - (HEART_MS - nextHeartMs(p, now)) };
}

/** Level n starts at 50 * n * (n - 1) XP, so each level takes 100 XP more than the last. */
export function level(xp: number) {
  const n = Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2);
  const from = 50 * n * (n - 1);
  return { n, into: xp - from, size: 100 * n };
}

export function addXp(p: Progress, xp: number, now = new Date()): Progress {
  const k = dayKey(now);
  return { ...p, xp: p.xp + xp, days: { ...p.days, [k]: (p.days[k] ?? 0) + xp } };
}

export function isOpen(p: Progress, index: number): boolean {
  const s = stops[index];
  return index === 0 || s.lesson.id in p.done || stops[index - 1].lesson.id in p.done || (s.first && p.opened.includes(s.unit.id));
}

/** The lesson to do next: the first unfinished one after the furthest opened point. */
export function currentIndex(p: Progress): number {
  const jump = Math.max(0, ...p.opened.map(id => stops.findIndex(s => s.unit.id === id)));
  const next = stops.findIndex((s, i) => i >= jump && !(s.lesson.id in p.done));
  return next >= 0 ? next : stops.findIndex(s => !(s.lesson.id in p.done));
}

/** Start at a tier: 0 beginner, 1 intermediate, 2 advanced. */
export const startAt = (p: Progress, tier: number): Progress => ({
  ...p, started: true, opened: tier === 0 ? p.opened : [...p.opened, units.find(u => u.tier === tier)!.id],
});

export const lessonXp = (right: number, repeat: boolean) => (repeat ? 5 : 10 + right);

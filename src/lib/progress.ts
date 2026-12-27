import { findPractice, practiceIds, stops, units } from '../content';
import { skills, skillsFor } from '../content/skills';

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
  /** Unit id → best test score, 0 to 1. */
  tests: Record<string, number>;
  /** Exercise id → how well it is remembered, and the day to ask it again. */
  cards: Record<string, Card>;
  /** The last day the daily review was finished. */
  daily: string;
  /** Skill id → how much trouble it gives. A weak spot from WEAK upward. */
  slips: Record<string, number>;
  /** Project id → the part reached, the program so far, and whether it was ever finished. */
  projects: Record<string, { part: number; code: string; done: boolean }>;
  /** Time of the daily reminder as HH:MM, or empty for none. */
  remind: string;
  /** The newest entry of news.json that was shown. */
  news: string;
};

/** `box` goes up with each right answer on or after the due day, and back to 0 after a mistake. */
export type Card = { box: number; due: string };

export const fresh = (): Progress => ({
  v: 1, started: false, goal: 30, sound: true, xp: 0, days: {}, done: {}, opened: [], hearts: MAX_HEARTS, heartsAt: 0, missed: [], tests: {}, cards: {}, daily: '', slips: {}, projects: {}, remind: '', news: '',
});

const KEY = 'codesteps';

export function parse(raw: string | null): Progress {
  try {
    const p = JSON.parse(raw ?? 'null');
    if (p?.v !== 1) return fresh();
    const merged: Progress = { ...fresh(), ...p };
    // Lessons can change between versions, so drop reviews that no longer exist.
    merged.missed = merged.missed.filter(id => findPractice(id));
    merged.cards = Object.fromEntries(Object.entries(merged.cards).filter(([id]) => findPractice(id)));
    // Saves from before weak spots existed: start from the mistakes that are still open.
    if (!p.slips) for (const id of merged.missed) merged.slips = addSlips(merged, id, false, false).slips;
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

/** Days until a question comes back, by box. */
const WAIT = [1, 1, 3, 7, 16, 35];
export const DAILY_SIZE = 8;
export const TEST_PASS = 0.8;

/** Remember an answer, and decide when to ask again. */
export function remember(p: Progress, id: string, ok: boolean, now = new Date()): Progress {
  const old = p.cards[id], today = dayKey(now);
  // Answering again before it is due proves little, so it changes nothing.
  if (ok && old && old.due > today) return p;
  const box = ok ? Math.min(WAIT.length - 1, (old?.box ?? 0) + 1) : 0;
  return { ...p, cards: { ...p.cards, [id]: { box, due: dayKey(daysAgo(now, -WAIT[box])) } } };
}

const shuffle = <T>(xs: T[], rand: () => number) => xs.map(x => [rand(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const isCode = (id: string) => findPractice(id)!.t === 'code';

/** Today's review: due questions from finished lessons, weakest first, spread over lessons, at most one coding task. */
export function dailyIds(p: Progress, now = new Date(), rand = Math.random): string[] {
  const today = dayKey(now);
  const box = (id: string) => (p.missed.includes(id) ? -1 : p.cards[id]?.box ?? 1);
  const due = shuffle(stops.filter(s => s.lesson.id in p.done).flatMap(s => practiceIds(s.lesson)), rand)
    .filter(id => !p.cards[id] || p.cards[id].due <= today)
    .sort((a, b) => box(a) - box(b));
  const picked: string[] = [];
  for (const perLesson of [2, Infinity]) {
    for (const id of due) {
      if (picked.length === DAILY_SIZE) break;
      if (picked.includes(id) || (isCode(id) && picked.some(isCode))) continue;
      if (picked.filter(x => x.split('/')[0] === id.split('/')[0]).length < perLesson) picked.push(id);
    }
  }
  return picked.sort((a, b) => Number(isCode(a)) - Number(isCode(b)));
}

export const dailyReady = (p: Progress, now = new Date()) => p.daily !== dayKey(now) && dailyIds(p, now).length > 0;

/** A unit test: three questions from each lesson, mixed, then one coding task. */
export function testIds(unitId: string, rand = Math.random): string[] {
  const all = units.find(u => u.id === unitId)!.lessons.map(l => shuffle(practiceIds(l), rand));
  return [...shuffle(all.flatMap(ids => ids.filter(id => !isCode(id)).slice(0, 3)), rand), shuffle(all.flat().filter(isCode), rand)[0]];
}

export const testOpen = (p: Progress, unitId: string) => units.find(u => u.id === unitId)!.lessons.every(l => l.id in p.done);
export const passed = (p: Progress, unitId: string) => (p.tests[unitId] ?? 0) >= TEST_PASS;

export const WEAK = 2;

/** A mistake counts 1 and a right answer takes back a half, or a whole one while working on the weak spot itself. */
export function addSlips(p: Progress, exerciseId: string, ok: boolean, drill: boolean): Progress {
  const slips = { ...p.slips };
  for (const s of skillsFor(exerciseId)) slips[s.id] = Math.max(0, Math.min(5, (slips[s.id] ?? 0) + (ok ? (drill ? -1 : -0.5) : 1)));
  return { ...p, slips };
}

/** What the learner keeps mixing up, worst first. */
export const weakSpots = (p: Progress) => skills.filter(s => (p.slips[s.id] ?? 0) >= WEAK).sort((a, b) => p.slips[b.id] - p.slips[a.id]);

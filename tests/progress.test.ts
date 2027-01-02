import { expect, it } from 'vitest';
import * as P from '../src/lib/progress';
import { findPractice, practiceIds, stops, units } from '../src/content';
import { reminderTimes } from '../src/lib/remind';
import { makeBackup, readBackup } from '../src/lib/backup';
import { addProgram, parseShelf, removeProgram } from '../src/lib/programs';
import { newer } from '../src/lib/update';

const now = new Date(2026, 2, 1, 9);
const at = now.getTime();

it('counts a streak across a month end, and keeps it until the day is over', () => {
  const p = { ...P.fresh(), days: { '2026-02-27': 10, '2026-02-28': 10 } };
  expect(P.streak(p, now)).toBe(2);
  expect(P.streak(P.addXp(p, 5, now), now)).toBe(3);
  expect(P.streak(p, new Date(2026, 2, 2))).toBe(0);
});

it('refills hearts over time without restarting the clock', () => {
  let p = P.loseHeart(P.fresh(), at);
  expect(P.heartsNow(p, at)).toBe(4);
  p = P.loseHeart(p, at + P.HEART_MS / 2);
  expect(P.heartsNow(p, at + P.HEART_MS / 2)).toBe(3);
  expect(P.heartsNow(p, at + P.HEART_MS)).toBe(4);
  expect(P.heartsNow(p, at + 99 * P.HEART_MS)).toBe(P.MAX_HEARTS);
  for (let i = 0; i < 9; i++) p = P.loseHeart(p, at);
  expect(P.heartsNow(p, at)).toBe(0);
  expect(P.heartsNow(P.gainHeart(p, at), at)).toBe(1);
});

it('computes levels at the boundaries', () => {
  expect(P.level(0)).toEqual({ n: 1, into: 0, size: 100 });
  expect(P.level(99).n).toBe(1);
  expect(P.level(100)).toEqual({ n: 2, into: 0, size: 200 });
  expect(P.level(300).n).toBe(3);
});

it('opens lessons in order, or from a chosen tier', () => {
  const p = P.fresh();
  expect(P.isOpen(p, 0)).toBe(true);
  expect(P.isOpen(p, 1)).toBe(false);
  expect(P.isOpen({ ...p, done: { print: 1 } }, 1)).toBe(true);
  const adv = P.startAt(p, 2);
  expect(stops[P.currentIndex(adv)].unit.id).toBe('pythonic');
  expect(P.isOpen(adv, P.currentIndex(adv))).toBe(true);
  const all = { ...p, done: Object.fromEntries(stops.map(s => [s.lesson.id, 1])) };
  expect(P.currentIndex(all)).toBe(-1);
});

it('survives damaged or outdated saves', () => {
  expect(P.parse('{oops').xp).toBe(0);
  expect(P.parse('{"v":1,"xp":7,"missed":["print/1","gone/2"]}')).toMatchObject({ xp: 7, goal: 30, sound: true, missed: ['print/1'] });
});

it('only offers a newer release that has a verifiable apk', () => {
  const rel = (tag: string, asset = {}) => ({
    tag_name: tag, body: 'notes',
    assets: [{ name: 'codesteps.apk', size: 9, digest: 'sha256:' + 'a'.repeat(64), browser_download_url: 'https://github.com/x/y.apk', ...asset }],
  });
  expect(newer(rel('v0.1.12'), 9)).toMatchObject({ version: '0.1.12', build: 12, sha256: 'a'.repeat(64) });
  expect(newer(rel('v0.1.9'), 9)).toBeNull();
  expect(newer(rel('nightly'), 9)).toBeNull();
  expect(newer(rel('v0.1.12', { digest: null }), 9)).toBeNull();
  expect(newer({ message: 'Not Found' }, 9)).toBeNull();
});

it('brings a question back later each time it is right, and soon after a mistake', () => {
  const id = 'print/x0', day = (n: number) => new Date(2026, 2, 1 + n);
  let p = P.remember(P.fresh(), id, true, day(0));
  expect(p.cards[id]).toEqual({ box: 1, due: '2026-03-02' });
  expect(P.remember(p, id, true, day(0))).toBe(p);
  p = P.remember(p, id, true, day(1));
  expect(p.cards[id].due).toBe('2026-03-05');
  p = P.remember(p, id, true, day(4));
  expect(p.cards[id].due).toBe('2026-03-12');
  expect(P.remember(p, id, false, day(5)).cards[id]).toEqual({ box: 0, due: '2026-03-07' });
});

it('builds a daily review from finished lessons, mistakes first', () => {
  expect(P.dailyIds(P.fresh(), now)).toEqual([]);
  const p = { ...P.fresh(), done: { print: 1, variables: 1, numbers: 1, if: 1 }, missed: ['numbers/x1', 'if/x0'] };
  for (let i = 0; i < 50; i++) {
    const ids = P.dailyIds(p, now);
    expect(new Set(ids).size).toBe(P.DAILY_SIZE);
    expect(ids).toEqual(expect.arrayContaining(p.missed));
    expect(ids.filter(id => findPractice(id)!.t === 'code').length).toBeLessThanOrEqual(1);
    expect(new Set(ids.map(id => id.split('/')[0])).size).toBe(4);
  }
  let q: P.Progress = { ...P.fresh(), done: { print: 1 } };
  for (const id of practiceIds(stops[0].lesson)) q = P.remember(q, id, true, now);
  expect(P.dailyReady(q, now)).toBe(false);
  expect(P.dailyReady(q, new Date(2026, 2, 2))).toBe(true);
  expect(P.dailyReady({ ...q, daily: '2026-03-02' }, new Date(2026, 2, 2))).toBe(false);
});

it('makes a mixed test for every unit, open once its lessons are done', () => {
  for (const u of units) for (let i = 0; i < 20; i++) {
    const ids = P.testIds(u.id);
    expect(new Set(ids).size).toBe(u.lessons.length * 3 + 1);
    expect(findPractice(ids.at(-1)!)!.t).toBe('code');
    for (const l of u.lessons) expect(ids.filter(id => id.startsWith(l.id + '/')).length).toBeGreaterThanOrEqual(3);
  }
  const done = Object.fromEntries(units[0].lessons.map(l => [l.id, 1]));
  expect(P.testOpen({ ...P.fresh(), done }, units[0].id)).toBe(true);
  expect(P.testOpen({ ...P.fresh(), done: { print: 1 } }, units[0].id)).toBe(false);
});

it('keeps progress saved by an older version', () => {
  expect(P.parse('{"v":1,"xp":50,"done":{"print":1}}')).toMatchObject({ xp: 50, done: { print: 1 }, tests: {}, cards: {}, daily: '' });
});

it('notices a mix-up after two mistakes, and forgets it after good answers', () => {
  let p = P.addSlips(P.fresh(), 'def/3', false, false);
  expect(P.weakSpots(p)).toEqual([]);
  p = P.addSlips(p, 'def/x1', false, false);
  expect(P.weakSpots(p).map(s => s.id)).toEqual(['return']);
  for (const i of [0, 1]) p = P.addSlips(p, `def/return.${i}`, true, true);
  expect(P.weakSpots(p)).toEqual([]);
  expect(p.slips.return).toBe(0);
});

it('finds weak spots in a save from before they existed, once', () => {
  const p = P.parse('{"v":1,"missed":["def/3","def/x1"]}');
  expect(P.weakSpots(p).map(s => s.id)).toEqual(['return']);
  expect(P.parse(JSON.stringify(p)).slips).toEqual(p.slips);
});

it('plans reminders for two weeks, leaving out days with practice', () => {
  const days = { '2026-03-01': 10 };
  const t = reminderTimes('18:30', days, now);
  expect(t).toHaveLength(14);
  expect(t[0]).toEqual(new Date(2026, 2, 2, 18, 30));
  expect(reminderTimes('18:30', {}, now)[0]).toEqual(new Date(2026, 2, 1, 18, 30));
  expect(reminderTimes('08:00', {}, now)[0]).toEqual(new Date(2026, 2, 2, 8, 0));
  expect(reminderTimes('', {}, now)).toEqual([]);
});

it('restores a backup exactly, and refuses a damaged one', () => {
  const p = { ...P.fresh(), started: true, xp: 70, done: { print: 1 }, projects: { greeter: { part: 2, code: 'print("Żółć 🐐")', done: false } } };
  const shelf = { at: 1, list: [{ name: 'a', code: 'x = "é"' }, { name: 'b', code: '' }] };
  const text = makeBackup(p, shelf);
  expect(readBackup(text)).toEqual({ progress: p, shelf });
  expect(readBackup(`Here it is:\n${text.slice(0, 40)}\n${text.slice(40)}\n`)).toEqual({ progress: p, shelf });
  for (const bad of ['', 'hello', text.slice(0, -30), 'CODESTEPS1:e30=']) expect(readBackup(bad)).toBeNull();
});

it('keeps the old playground program, and manages several', () => {
  let s = parseShelf(null, 'print(1)');
  expect(s).toEqual({ at: 0, list: [{ name: 'Program 1', code: 'print(1)' }] });
  s = addProgram(addProgram(s));
  expect(s.list.map(x => x.name)).toEqual(['Program 1', 'Program 2', 'Program 3']);
  s = addProgram(removeProgram({ ...s, at: 1 }));
  expect(new Set(s.list.map(x => x.name)).size).toBe(3);
  expect(removeProgram(parseShelf(null, 'x')).list).toEqual([{ name: 'Program 1', code: '' }]);
  expect(parseShelf('{"at":9,"list":[{"name":"a","code":"b"},{"bad":1}]}')).toEqual({ at: 0, list: [{ name: 'a', code: 'b' }] });
});

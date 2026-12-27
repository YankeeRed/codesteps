import { expect, it } from 'vitest';
import * as P from '../src/lib/progress';
import { stops } from '../src/content';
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

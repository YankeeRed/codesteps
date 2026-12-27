import { beginner } from './beginner';
import { intermediate } from './intermediate';
import { advanced } from './advanced';
import type { Item, Lesson, Practice, Unit } from './types';

export const units: Unit[] = [...beginner, ...intermediate, ...advanced];
export const tiers = ['Beginner', 'Intermediate', 'Advanced'] as const;

export type Stop = { lesson: Lesson; unit: Unit; first: boolean };
export const stops: Stop[] = units.flatMap(unit => unit.lessons.map((lesson, i) => ({ lesson, unit, first: i === 0 })));

export const isPractice = (item: Item): item is Practice => item.t !== 'learn';

/** Exercise ids look like "print/3": lesson id, then position in the lesson. */
export function findPractice(id: string): Practice | undefined {
  const [lessonId, i] = id.split('/');
  const item = stops.find(s => s.lesson.id === lessonId)?.lesson.items[Number(i)];
  return item && isPractice(item) ? item : undefined;
}

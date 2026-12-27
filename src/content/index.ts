import { beginner } from './beginner';
import { intermediate } from './intermediate';
import { extra } from './extra';
import { advanced } from './advanced';
import type { Item, Lesson, Practice, Unit } from './types';

export const units: Unit[] = [...beginner, ...intermediate, ...advanced];
export const tiers = ['Beginner', 'Intermediate', 'Advanced'] as const;

export type Stop = { lesson: Lesson; unit: Unit; first: boolean };
export const stops: Stop[] = units.flatMap(unit => unit.lessons.map((lesson, i) => ({ lesson, unit, first: i === 0 })));

export const isPractice = (item: Item): item is Practice => item.t !== 'learn';

/** Exercise ids look like "print/3" (lesson, position) or "print/x1" for the extra practice. */
export function findPractice(id: string): Practice | undefined {
  const [lessonId, at] = id.split('/');
  if (at?.startsWith('x')) return extra[lessonId]?.[Number(at.slice(1))];
  const item = stops.find(s => s.lesson.id === lessonId)?.lesson.items[Number(at)];
  return item && isPractice(item) ? item : undefined;
}

/** Every exercise id of a lesson: its own questions, then the extra ones. */
export const practiceIds = (lesson: Lesson): string[] => [
  ...lesson.items.flatMap((it, i) => (isPractice(it) ? [`${lesson.id}/${i}`] : [])),
  ...extra[lesson.id].map((_, i) => `${lesson.id}/x${i}`),
];

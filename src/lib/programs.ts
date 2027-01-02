/** The learner's own programs in the Playground. */
export type Program = { name: string; code: string };
export type Shelf = { at: number; list: Program[] };

const KEY = 'codesteps-programs', OLD = 'codesteps-playground';
const DEMO = '# Try anything here. Nothing can break.\nfor steps in range(1, 6):\n    print("^" * steps)\n';

export function parseShelf(raw: string | null, old: string | null = null): Shelf {
  try {
    const s = JSON.parse(raw ?? 'null');
    const list: Program[] = (s?.list ?? []).filter((x: Program) => typeof x?.name === 'string' && typeof x?.code === 'string');
    if (list.length) return { at: Math.min(Math.max(0, Number(s.at) || 0), list.length - 1), list };
  } catch { /* start again below */ }
  return { at: 0, list: [{ name: 'Program 1', code: old ?? DEMO }] };
}

export const loadShelf = (): Shelf => { try { return parseShelf(localStorage.getItem(KEY), localStorage.getItem(OLD)); } catch { return parseShelf(null); } };
export const saveShelf = (s: Shelf) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } };

/** A new empty program with a name that is still free. */
export function addProgram(s: Shelf): Shelf {
  let n = s.list.length + 1;
  while (s.list.some(x => x.name === `Program ${n}`)) n++;
  return { at: s.list.length, list: [...s.list, { name: `Program ${n}`, code: '' }] };
}
export function removeProgram(s: Shelf): Shelf {
  const list = s.list.filter((_, i) => i !== s.at);
  return list.length ? { at: Math.max(0, s.at - 1), list } : { at: 0, list: [{ name: 'Program 1', code: '' }] };
}

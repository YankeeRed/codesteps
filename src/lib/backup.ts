import { parse, type Progress } from './progress';
import { parseShelf, type Shelf } from './programs';

const MARK = 'CODESTEPS1:';

/** Everything the app knows, as one piece of text that survives being mailed or pasted. */
export function makeBackup(progress: Progress, shelf: Shelf): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ progress, shelf }));
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return MARK + btoa(s);
}

/** Null if the text is not a complete backup. */
export function readBackup(text: string): { progress: Progress; shelf: Shelf } | null {
  const at = text.indexOf(MARK);
  if (at < 0) return null;
  try {
    const raw = atob(text.slice(at + MARK.length).replace(/\s/g, ''));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
    if (data?.progress?.v !== 1) return null;
    return { progress: parse(JSON.stringify(data.progress)), shelf: parseShelf(JSON.stringify(data.shelf ?? null)) };
  } catch {
    return null;
  }
}

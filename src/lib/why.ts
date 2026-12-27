import type { Practice } from '../content/types';
import { whyNot } from '../content/whynot';
import { tidy, type Trace } from './grade';

/** The finished, working code of an exercise, if it has any. */
export function rightCode(ex: Practice): string | undefined {
  switch (ex.t) {
    case 'choice': case 'output': return ex.code;
    case 'fill': return ex.code.split('___').map((s, i) => s + (ex.blanks[i] ?? '')).join('');
    case 'order': return ex.lines.join('\n');
    case 'bug': return ex.code.split('\n').map((l, i) => (i === ex.line ? ex.fix : l)).join('\n');
    case 'code': return ex.solution;
  }
}

const show = (s: string) => `\`${s.replaceAll('`', "'") || ' '}\``;
const quoted = (s: string) => /^(["']).*\1$/.test(s.trim());

/** What is wrong with this particular answer. `mine` is what the learner chose, typed or built; for bug hunts the line, from 0. */
export function whatWentWrong(ex: Practice, id: string, mine: string): string {
  switch (ex.t) {
    case 'choice': return whyNot[id][ex.options.indexOf(mine) - 1];
    case 'output': {
      const got = tidy(mine).split('\n'), want = tidy(ex.answer).split('\n');
      const i = want.findIndex((l, n) => l !== got[n]?.trimEnd());
      if (got.some(quoted) && got.map(l => (quoted(l) ? l.trim().slice(1, -1) : l)).join('\n') === want.join('\n')) return 'The words are right, but Python does not print the quotes. They only mark where text starts and ends.';
      if (got.join('\n').toLowerCase() === want.join('\n').toLowerCase()) return 'Nearly right. Only the capital letters are different.';
      if (got.join('').replace(/\s/g, '') === want.join('').replace(/\s/g, '')) return `Nearly right. Only the spaces or line breaks are different. The program prints ${want.length} ${want.length === 1 ? 'line' : 'lines'}.`;
      if (i < 0) return `The start is right, but the program stops after ${show(want.at(-1)!)}.`;
      if (got[i] === undefined) return `The start is right, but the program prints ${want.length} lines. The next one is ${show(want[i])}.`;
      return `${want.length > 1 ? `Line ${i + 1} of the output` : 'The output'} is ${show(want[i])}, not ${show(got[i])}.`;
    }
    case 'fill': {
      // Recover what went into each blank by walking along the fixed parts.
      const parts = ex.code.split('___');
      let at = parts[0].length;
      const wrong: string[] = [];
      for (const [i, blank] of ex.blanks.entries()) {
        const word = [...ex.blanks, ...ex.extra].filter(w => mine.startsWith(w + parts[i + 1], at)).sort((a, b) => b.length - a.length)[0] ?? '';
        if (word !== blank) wrong.push(`${ex.blanks.length > 1 ? `Blank ${i + 1}` : 'The blank'} needs ${show(blank)}, and you put in ${show(word)}.`);
        at += word.length + parts[i + 1].length;
      }
      return wrong.join(' ');
    }
    case 'order': {
      const got = mine.split('\n'), i = ex.lines.findIndex((l, n) => l !== got[n]);
      return `${i ? `The first ${i === 1 ? 'line is' : `${i} lines are`} right. ` : ''}Line ${i + 1} should be ${show(ex.lines[i].trim())}, but you put ${show(got[i].trim())} there.`;
    }
    case 'bug': return `Line ${Number(mine) + 1} is fine. The mistake is in line ${ex.line + 1}.`;
    case 'code': return '';
  }
}

/** Which line of the program printed line `n` (from 0) of the output, and what happened there. */
export function printedBy(trace: Trace, code: string, n: number) {
  const lines = code.split('\n');
  // A step shows the output from before its line runs. A line is finished at the next step that is not deeper inside a call.
  const { steps } = trace;
  const after = steps.findIndex(s => s.out.split('\n').length - 1 > n);
  const step = steps.findLast((s, i) => s.line !== null && s.returned === null && lines[s.line - 1].includes('print(')
    && steps.findIndex((t, j) => j > i && t.calls.length <= s.calls.length) === after);
  return after > 0 && step ? { line: step.line!, say: step.say } : null;
}

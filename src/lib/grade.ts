import type { Code } from '../content/types';

/** A plain explanation of a mistake, with the corrected line when there is one. */
export type Advice = { say: string; line: number; fix: string | null };

export type RunResult = {
  out: string; error: string | null; kind: string | null; line: number | null;
  /** Message from a failed check. */
  failed: string | null;
  advice: Advice | null;
  /** The question the program is waiting on, or null when it has ended. */
  ask: string | null;
  /** The output without what was typed in. */
  plain: string;
};

export type Step = {
  /** The line about to run, or null once the program has ended. */
  line: number | null; vars: [string, string][]; out: string; calls: string[]; returned: string | null;
  /** What the line is about to do, in plain words. */
  say: string;
};
export type Trace = { steps: Step[]; error: string | null; kind: string | null; line: number | null; cut: boolean; advice: Advice | null; ask: string | null };

/** Ignore trailing spaces and blank lines at either end; everything else must match. */
export const tidy = (s: string) =>
  s.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '');

export const sameOutput = (a: string, b: string) => tidy(a) === tidy(b);

export const fillCode = (code: string, tokens: string[]) => {
  let i = 0;
  return code.replace(/___/g, () => tokens[i++] ?? '___');
};

/** Comments must not satisfy "use a loop" style rules. */
const withoutComments = (code: string) => code.replace(/^\s*#.*$/gm, '');

/** Returns null when the code passes, otherwise what to tell the learner. */
export function gradeCode(ex: Code, code: string, run: RunResult): string | null {
  if (run.kind) return explainError(run);
  if (run.ask !== null) return 'Your program is still waiting for an answer. It asks more questions than this task needs.';
  const missing = ex.must?.find(([re]) => !new RegExp(re).test(withoutComments(code)));
  if (missing) return missing[1];
  if (run.failed) return run.failed;
  if (ex.out !== undefined && !sameOutput(run.out, ex.out)) {
    return explainOutput(tidy(run.out), tidy(ex.out));
  }
  return null;
}

type Run = (code: string, check?: string, opts?: { inputs?: string[]; setup?: string }) => Promise<RunResult>;

/** Runs the code and grades it. A task with `tests` is tried once for each of them, with different answers typed in. */
export async function testCode(ex: Code, code: string, run: Run): Promise<{ run: RunResult; problem: string | null }> {
  if (!ex.tests) {
    const r = await run(code, ex.check);
    return { run: r, problem: gradeCode(ex, code, r) };
  }
  let r!: RunResult;
  for (const t of ex.tests) {
    r = await run(code, t.check, { inputs: t.inputs, setup: t.setup });
    const typed = t.inputs?.length ? `I typed ${t.inputs.map(i => `\`${i}\``).join(', then ')}. ` : '';
    if (r.ask !== null) return { run: r, problem: `${typed}After that, your program asked another question: \`${r.ask.trim() || 'input()'}\`. It should not need one here.` };
    const problem = gradeCode({ ...ex, tests: undefined }, code, r);
    if (problem) return { run: r, problem: r.kind ? problem : typed + problem };
    const lost = t.has?.find(h => !r.plain.includes(h));
    if (lost !== undefined) {
      const near = r.plain.toLowerCase().includes(lost.toLowerCase());
      return { run: r, problem: `${typed}The output should contain \`${lost}\`. ${near ? 'Only the capital letters are different.' : ''}`.trim() };
    }
    const bad = t.not?.find(h => r.plain.includes(h));
    if (bad !== undefined) return { run: r, problem: `${typed}The output should not contain \`${bad}\` in that case.` };
  }
  return { run: r, problem: null };
}

/** Says what is different between what was printed and what was asked for. */
export function explainOutput(got: string, want: string): string {
  if (!got) return 'Nothing was printed. Use `print()` to show your answer.';
  if (got.toLowerCase() === want.toLowerCase()) return 'Very close. Only the capital letters are different.';
  if (got.replace(/\s/g, '') === want.replace(/\s/g, '')) return 'Very close. Only the spaces or line breaks are different.';
  if (got.replace(/[^\w\s]/g, '') === want.replace(/[^\w\s]/g, '')) return 'Very close. Check the punctuation, such as commas and full stops.';
  const g = got.split('\n'), w = want.split('\n'), i = w.findIndex((l, n) => l !== g[n]);
  if (i < 0) return `The first ${w.length === 1 ? 'line is' : `${w.length} lines are`} right, but then too much is printed. Extra: \`${g[w.length]}\`.`;
  if (g[i] === undefined) return `Good so far. Still missing after that: \`${w[i]}\`.`;
  if (g[i] && w[i].startsWith(g[i])) return `Good start. After \`${g[i]}\` there should also be \`${w[i].slice(g[i].length).trim()}\`.`;
  return `${w.length > 1 ? `Line ${i + 1} of the output` : 'The output'} should be \`${w[i]}\`, but yours is \`${g[i] || ' '}\`.`;
}

const hints: Record<string, string> = {
  NameError: 'Python does not know this name. Check the spelling, or add quotes if you meant text.',
  SyntaxError: 'Python could not read this line. Look for a missing colon, quote or bracket.',
  IndentationError: 'Check the spaces at the start of the line. Blocks are indented by 4 spaces.',
  TabError: 'Use spaces only, not a mix of tabs and spaces.',
  TypeError: 'These types do not work together. You may need int() or str().',
  ValueError: 'The type is right, but this value does not work here.',
  IndexError: 'That position does not exist. Remember that counting starts at 0.',
  KeyError: 'The dictionary does not have this key.',
  ZeroDivisionError: 'You cannot divide by zero.',
  AttributeError: 'This value has no method or attribute with that name.',
  RecursionError: 'The function keeps calling itself. Add a case where it stops.',
};

/** The general hint for an error, used when there is no specific advice. */
export const generalHint = (kind: string | null) => hints[kind ?? ''] ?? 'Read the line again slowly, one character at a time.';

export function explainError(run: Pick<RunResult, 'kind' | 'error' | 'line'>): string {
  const where = run.line ? ` on line ${run.line}` : '';
  const head = run.kind === 'Output' || run.kind === 'Timeout' ? run.error! : `${run.kind}${where}: ${run.error}`;
  return hints[run.kind ?? ''] ? `${head}\n${hints[run.kind!]}` : head;
}

import type { Code } from '../content/types';

export type RunResult = {
  out: string; error: string | null; kind: string | null; line: number | null;
  /** Message from a failed check. */
  failed: string | null;
};

export type Step = {
  /** The line about to run, or null once the program has ended. */
  line: number | null; vars: [string, string][]; out: string; calls: string[]; returned: string | null;
  /** What the line is about to do, in plain words. */
  say: string;
};
export type Trace = { steps: Step[]; error: string | null; kind: string | null; line: number | null; cut: boolean };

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
  const missing = ex.must?.find(([re]) => !new RegExp(re).test(withoutComments(code)));
  if (missing) return missing[1];
  if (run.failed) return run.failed;
  if (ex.out !== undefined && !sameOutput(run.out, ex.out)) {
    return tidy(run.out) === '' ? 'Nothing was printed. Use print() to show your answer.' : 'The output is not quite what was asked for. Compare the two below.';
  }
  return null;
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

export function explainError(run: Pick<RunResult, 'kind' | 'error' | 'line'>): string {
  const where = run.line ? ` on line ${run.line}` : '';
  const head = run.kind === 'Output' || run.kind === 'Timeout' ? run.error! : `${run.kind}${where}: ${run.error}`;
  return hints[run.kind ?? ''] ? `${head}\n${hints[run.kind!]}` : head;
}

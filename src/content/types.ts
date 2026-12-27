/** Text fields support `inline code` with backticks. */
export type Learn = { t: 'learn'; title: string; body: string; code?: string };
/** The first option is the right one; the app shuffles them. */
export type Choice = { t: 'choice'; ask: string; code?: string; options: string[]; why: string };
/** Predict exactly what the code prints. */
export type Output = { t: 'output'; code: string; answer: string; why: string };
/** Each ___ takes one token from `blanks`, in order. `extra` adds wrong tokens to the bank. */
export type Fill = { t: 'fill'; ask: string; code: string; blanks: string[]; extra: string[]; out: string; why: string };
/** Lines in the right order; the app shuffles them. */
export type Order = { t: 'order'; ask: string; lines: string[]; out: string; why: string };
/** Tap the broken line. `line` counts from 0. */
export type Bug = { t: 'bug'; ask: string; code: string; line: number; fix: string; out: string; why: string };
/** Write real code. Passes when it prints `out` (if given) and `check` (if given) raises no AssertionError. */
export type Code = {
  t: 'code'; ask: string; starter: string; solution: string; out?: string; check?: string;
  /** [regular expression, message shown when the code does not match it] */
  must?: [string, string][];
  /** First hint, for tasks other than the last one of a lesson. */
  hint?: string;
  /** Tried one after the other instead of a single run, with `inputs` typed in. */
  tests?: Test[];
};
/** `has` must appear in the output and `not` must not. `setup` runs first, for example to fix random numbers. */
export type Test = { inputs?: string[]; has?: string[]; not?: string[]; check?: string; setup?: string };
export type Practice = Choice | Output | Fill | Order | Bug | Code;
export type Item = Learn | Practice;
export type Lesson = { id: string; title: string; items: Item[] };
export type Unit = { id: string; title: string; goal: string; tier: 0 | 1 | 2; lessons: Lesson[] };

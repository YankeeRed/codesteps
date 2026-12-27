// Runs every exercise in the course through the same Python the app ships.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadPyodide } from 'pyodide';
import { isPractice, stops, units } from '../src/content';
import { explainError, fillCode, gradeCode, sameOutput, type RunResult } from '../src/lib/grade';

let run: (code: string, check?: string) => RunResult;
beforeAll(async () => {
  const py = await loadPyodide();
  py.runPython(readFileSync('src/runner/harness.py', 'utf8'));
  const fn = py.globals.get('run_user_code');
  run = (code, check) => JSON.parse(fn(code, check ?? null));
}, 60000);

const permutations = <T,>(xs: T[], n = xs.length): T[][] =>
  n === 0 ? [[]] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)], n - 1).map(p => [x, ...p]));

/** Clean run that prints exactly `out`. */
const prints = (code: string, out: string) => {
  const r = run(code);
  return !r.kind && sameOutput(r.out, out);
};

it('has unique ids', () => {
  const ids = [...units.map(u => u.id), ...stops.map(s => s.lesson.id)];
  expect(new Set(ids).size).toBe(ids.length);
});

for (const { lesson } of stops) {
  describe(lesson.id, () => {
    it('ends with writing real code', () => expect(lesson.items.at(-1)!.t).toBe('code'));
    lesson.items.forEach((ex, i) => {
      it(`${i} ${ex.t}`, () => {
        if (!isPractice(ex)) {
          if (ex.code) {
            const r = run(ex.code);
            expect(r.kind, r.error ?? '').toBeNull();
          }
          return;
        }
        switch (ex.t) {
          case 'choice':
            expect(new Set(ex.options).size).toBe(ex.options.length);
            break;
          case 'output':
            expect(run(ex.code)).toMatchObject({ kind: null });
            expect(run(ex.code).out.trimEnd()).toBe(ex.answer);
            break;
          case 'fill': {
            expect(ex.code.match(/___/g)?.length).toBe(ex.blanks.length);
            const right = fillCode(ex.code, ex.blanks);
            const bank = [...ex.blanks, ...ex.extra];
            const passing = permutations(bank, ex.blanks.length).map(p => fillCode(ex.code, p)).filter(c => prints(c, ex.out));
            expect([...new Set(passing)]).toEqual([right]);
            break;
          }
          case 'order': {
            const passing = permutations(ex.lines).map(p => p.join('\n')).filter(c => prints(c, ex.out));
            expect(passing).toEqual([ex.lines.join('\n')]);
            break;
          }
          case 'bug': {
            expect(prints(ex.code, ex.out), 'broken version should not work').toBe(false);
            const lines = ex.code.split('\n');
            lines[ex.line] = ex.fix;
            expect(run(lines.join('\n')).out.trimEnd()).toBe(ex.out);
            break;
          }
          case 'code':
            expect(gradeCode(ex, ex.solution, run(ex.solution, ex.check))).toBeNull();
            expect(gradeCode(ex, ex.starter, run(ex.starter, ex.check)), 'starter should not pass').not.toBeNull();
        }
      });
    });
  });
}

describe('harness', () => {
  it('reports the line of an error', () => {
    const r = run('x = 1\nprint(y)');
    expect(r).toMatchObject({ kind: 'NameError', line: 2 });
    expect(explainError(r)).toContain('on line 2');
  });
  it('stops endless output', () => expect(run('while True:\n    print("x")').kind).toBe('Output'));
  it('keeps runs separate', () => {
    run('leak = 1');
    expect(run('print(leak)').kind).toBe('NameError');
  });
  it('does not accept rules satisfied only by a comment', () => {
    const ex = stops.find(s => s.lesson.id === 'for')!.lesson.items.at(-1)!;
    if (ex.t !== 'code') throw new Error();
    const cheat = '# for\nprint("2\\n4\\n6\\n8\\n10")';
    expect(gradeCode(ex, cheat, run(cheat))).toContain('loop');
  });
});

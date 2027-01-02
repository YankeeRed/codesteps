// Runs every exercise in the course through the same Python the app ships.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadPyodide } from 'pyodide';
import { findPractice, practiceIds, extraOf, isPractice, stops, units } from '../src/content';
import { extra } from '../src/content/extra';
import { challenges } from '../src/content/challenges';
import { glossary } from '../src/content/glossary';
import { asTask, projects } from '../src/content/projects';
import { freshIds, skills } from '../src/content/skills';
import type { Practice } from '../src/content/types';
import { printedBy } from '../src/lib/why';
import { walks } from '../src/content/walks';
import { errorGuide, topics } from '../src/content/guide';
import { explainError, explainOutput, fillCode, gradeCode, sameOutput, testCode, type RunResult, type Trace } from '../src/lib/grade';

type Opts = { inputs?: string[]; seed?: number; setup?: string };
let run: (code: string, check?: string, opts?: Opts) => RunResult;
let trace: (code: string, opts?: Opts) => Trace;
beforeAll(async () => {
  const py = await loadPyodide();
  py.runPython(readFileSync('src/runner/harness.py', 'utf8'));
  py.runPython(readFileSync('src/runner/advice.py', 'utf8'));
  const fn = py.globals.get('run_user_code');
  const tr = py.globals.get('trace_user_code');
  trace = (code, opts = {}) => JSON.parse(tr(code, JSON.stringify(opts)));
  run = (code, check, opts = {}) => JSON.parse(fn(code, check ?? null, JSON.stringify(opts)));
}, 60000);

const permutations = <T,>(xs: T[], n = xs.length): T[][] =>
  n === 0 ? [[]] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)], n - 1).map(p => [x, ...p]));

/** Clean run that prints exactly `out`. */
const prints = (code: string, out: string) => {
  const r = run(code);
  return !r.kind && sameOutput(r.out, out);
};

/** Whether an exercise is right: real output, one single answer, and a task that needs work. */
function verify(ex: Practice) {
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
}

it('has unique ids', () => {
  const ids = [...units.map(u => u.id), ...stops.map(s => s.lesson.id)];
  expect(new Set(ids).size).toBe(ids.length);
});

for (const { lesson } of stops) {
  describe(lesson.id, () => {
    it('ends with writing real code', () => expect(lesson.items.at(-1)!.t).toBe('code'));
    it('has extra practice', () => expect(extra[lesson.id].length).toBeGreaterThanOrEqual(4));
    [...lesson.items, ...extraOf(lesson.id)].forEach((ex, i) => {
      it(`${i} ${ex.t}`, () => {
        if (!isPractice(ex)) {
          if (ex.code) {
            const r = run(ex.code);
            expect(r.kind, r.error ?? '').toBeNull();
          }
          return;
        }
        verify(ex);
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

describe('programs built together', () => {
  it('has one for every lesson', () => expect(Object.keys(walks)).toEqual(stops.map(s => s.lesson.id)));
  for (const [id, walk] of Object.entries(walks)) {
    it(id, () => {
      const code = walk.parts.map(p => p[0]).join('\n'), r = run(code), last = stops.find(s => s.lesson.id === id)!.lesson.items.at(-1)!;
      expect(r.kind, r.error ?? '').toBeNull();
      expect(r.out.trim()).not.toBe('');
      if (last.t === 'code') expect(gradeCode(last, code, run(code, last.check)), 'must not give away the final task').not.toBeNull();
    });
  }
});

describe('guide', () => {
  it('covers every lesson, with two hints each', () => {
    expect(topics.map(t => t.id)).toEqual(stops.map(s => s.lesson.id));
    for (const t of topics) expect(t.hints.length, t.id).toBe(2);
  });
  for (const t of topics) {
    it(t.id, () => {
      for (const e of t.examples) expect(run(e.code).kind, e.code).toBeNull();
      for (const s of t.slips) {
        const good = run(s.right), bad = run(s.wrong);
        expect(good.kind, s.right).toBeNull();
        expect(bad.kind !== null || bad.out !== good.out, `should go wrong:\n${s.wrong}`).toBe(true);
      }
    });
  }
  it('names each error correctly', () => { for (const e of errorGuide) expect(run(e.code).kind).toBe(e.name); });
});

describe('stepping through code', () => {
  it('shows each line with the variables before it runs', () => {
    const t = trace('a = 1\na = a + 1\nprint(a)');
    expect(t.steps.map(s => s.line)).toEqual([1, 2, 3, null]);
    expect(t.steps[2].vars).toEqual([['a', '2']]);
    expect(t.steps.at(-1)!.out).toBe('2\n');
  });
  it('follows calls and what they return', () => {
    const t = trace('def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\nprint(f(2))');
    expect(Math.max(...t.steps.map(s => s.calls.length))).toBe(3);
    expect(t.steps.filter(s => s.returned).map(s => s.returned)).toEqual(['0', '1', '3']);
  });
  it('shows objects by their data', () => {
    const t = trace('class G:\n    def __init__(self):\n        self.x = 1\ng = G()');
    expect(t.steps.at(-1)!.vars).toEqual([['g', 'G(x=1)']]);
  });
  it('stops long loops and reports errors', () => {
    expect(trace('while True:\n    pass').cut).toBe(true);
    expect(trace('x = 1\nprint(y)')).toMatchObject({ kind: 'NameError', line: 2 });
    expect(trace('print(').kind).toBe('SyntaxError');
  });
  it('explains lines with their real values', () => {
    const says = (code: string) => trace(code).steps.map(s => s.say);
    expect(says('print(6 * 7)')[0]).toBe('`6 * 7` is `42`. `print` shows `42` on the screen.');
    expect(says('a = 10\na = a + 5').slice(0, 2)).toEqual(['Store `10` in `a`.', '`a` is `10`, so `a + 5` is `15`. Store `15` in `a`.']);
    expect(says('x = 3\nif x > 5:\n    print(1)')[1]).toBe('Is `x > 5` true? `x` is `3`, so no. Skip the indented lines.');
    expect(says('n = "Bo"\nprint(f"Hi {n}")')[1]).toContain('`f"Hi {n}"` is');
    expect(says('t = 2\nt += 3')[1]).toBe('`t` is `2`. After this line, `t` is `5`.');
  });
  it('explaining a line never changes the program', () => {
    const t = trace('it = iter([1, 2])\nprint(next(it))\nn = [1]\nn += [2]\nprint(n)\nx = 9 ** 9\nprint(len("a" * 10 ** 6))');
    expect(t.kind).toBeNull();
    expect(t.steps.at(-1)!.out).toBe('1\n[1, 2]\n1000000\n');
  });
  it('has an explanation for every line in the course', () => {
    const codes = [...Object.values(walks).map(w => w.parts.map(p => p[0]).join('\n')), ...topics.flatMap(t => t.examples.map(e => e.code)), ...stops.flatMap(s => s.lesson.items.flatMap(i => (i.t === 'learn' && i.code ? [i.code] : i.t === 'output' ? [i.code] : i.t === 'code' ? [i.solution] : [])))];
    const vague = codes.flatMap(c => trace(c).steps.filter(s => s.say === 'Run this line.').map(s => c.split('\n')[s.line! - 1]));
    expect(vague).toEqual([]);
  });
  it('matches the real output of every example in the course', () => {
    const codes = [...topics.flatMap(t => t.examples.map(e => e.code)), ...stops.flatMap(s => s.lesson.items.flatMap(i => (i.t === 'learn' && i.code ? [i.code] : i.t === 'output' ? [i.code] : [])))];
    for (const c of codes) { const t = trace(c); if (!t.cut) expect(t.steps.at(-1)!.out, c).toBe(run(c).out); }
  });
});

it('finds the line that printed each line of output', () => {
  for (const s of stops) for (const id of practiceIds(s.lesson)) {
    const ex = findPractice(id)!;
    if (ex.t !== 'output') continue;
    const t = trace(ex.code);
    if (t.cut) continue; // too long to trace to its end, so there is nothing to point at
    ex.answer.split('\n').forEach((_, n) => expect(printedBy(t, ex.code, n), `${id} line ${n}`).not.toBeNull());
  }
  const code = 'def f():\n    print("in")\n    return "out"\n\nprint(f())\nprint("end")';
  expect([0, 1, 2].map(n => printedBy(trace(code), code, n)?.line)).toEqual([2, 5, 6]);
  const g = 'def g(n):\n    if n > 0:\n        g(n - 1)\n        print(n)\n\ng(2)';
  expect(printedBy(trace(g), g, 1)).toMatchObject({ line: 4, say: expect.stringContaining('`2`') });
});

describe('advice on mistakes', () => {
  // [broken code, the corrected line]
  const fixes: [string, string][] = [
    ['name = "Mia"\nage = 12\nprint(f{name})', 'print(f"{name}")'],
    ['name = "Mia"\nage = 12\nprint(f{name} is {age} years old)', 'print(f"{name} is {age} years old")'],
    ['n = 1\nprint(f"{n is good")', 'print(f"{n} is good")'],
    ['print(f "a")', 'print(f"a")'],
    ['print("Hi)', 'print("Hi")'], ['print(Hi")', 'print("Hi")'], ['print("Hi', 'print("Hi")'], ['print("Hi"', 'print("Hi")'],
    ['print(“Hi”)', 'print("Hi")'], ['print(Hello world)', 'print("Hello world")'],
    ['if 3 > 2\n    print(1)', 'if 3 > 2:'], ['x = 3\nif x = 3:\n    print(x)', 'if x == 3:'], ['if 3 > 2:\nprint(1)', '    print(1)'],
    ['Print("a")', 'print("a")'], ['name = "Mia"\nprint(nmae)', 'print(name)'], ['print(hello)', 'print("hello")'],
    ['a = "5"\nprint(a + 1)', 'print(int(a) + 1)'], ['age = 5\nprint("Age " + age)', 'print("Age " + str(age))'], ['n = [1]\nn.add(3)', 'n.append(3)'],
  ];
  it.each(fixes)('%j', (code, fix) => {
    const a = run(code).advice!;
    expect(a.fix).toBe(fix);
    expect(trace(code).advice).toEqual(a);
    const lines = code.split('\n');
    lines[a.line - 1] = a.fix!;
    expect(run(lines.join('\n')).kind, 'the correction works').toBeNull();
  });
  it('says something specific when there is no single right line', () => {
    expect(run('n = [1, 2]\nprint(n[2])').advice!.say).toContain('positions 0 to 1');
    expect(run('print(x)\nx = 1').advice!.say).toContain('line 2');
    expect(run('x = 0\nprint(4 / x)').advice!.say).toContain('`x` is 0');
  });
  it('stays quiet when it does not know', () => { expect(run('$$').advice).toBeNull(); expect(run('print(n 3)').advice?.fix ?? '').not.toContain('"n 3"'); });
  it('explains every broken example in the course', () => {
    const broken = [...topics.flatMap(t => t.slips.map(s => s.wrong)), ...errorGuide.map(e => e.code), ...stops.flatMap(s => s.lesson.items.flatMap(i => (i.t === 'bug' ? [i.code] : []))), ...Object.values(extra).flat().flatMap(i => (i.t === 'bug' ? [i.code] : []))];
    const silent = broken.filter(c => { const r = run(c); return r.kind && r.kind !== 'RecursionError' && !r.advice; });
    expect(silent).toEqual([]);
  });
  it('compares outputs', () => {
    expect(explainOutput('Mia', 'Mia is 12')).toBe('Good start. After `Mia` there should also be `is 12`.');
    expect(explainOutput('mia', 'Mia')).toContain('capital');
    expect(explainOutput('1\n3', '1\n2')).toBe('Line 2 of the output should be `2`, but yours is `3`.');
    expect(explainOutput('1\n2\n3', '1\n2')).toContain('too much');
  });
});

describe('programs that ask questions', () => {
  it('stops at a question without an answer, and goes on once there is one', () => {
    const code = 'n = int(input("A? "))\nm = int(input("B? "))\nprint(n + m)';
    expect(run(code)).toMatchObject({ ask: 'A? ', out: 'A? ', kind: null });
    expect(run(code, undefined, { inputs: ['2'] })).toMatchObject({ ask: 'B? ', out: 'A? 2\nB? ' });
    expect(run(code, undefined, { inputs: ['2', '3'] })).toMatchObject({ ask: null, out: 'A? 2\nB? 3\n5\n', plain: 'A? \nB? \n5\n' });
    expect(run(code, undefined, { inputs: ['x'] })).toMatchObject({ kind: 'ValueError', line: 1 });
  });
  it('is not confused by a bare except or finally', () => {
    const code = 'while True:\n    try:\n        n = int(input("N? "))\n        break\n    except:\n        print("again")\n    finally:\n        print("-")\nprint(n)';
    expect(run(code)).toMatchObject({ ask: 'N? ', out: 'N? ' });
    expect(run(code, undefined, { inputs: ['x', '4'] }).out).toBe('N? x\nagain\n-\nN? 4\n-\n4\n');
  });
  it('repeats the same random numbers for the same seed, and forgets a fixed one', () => {
    const code = 'import random\nprint([random.randint(1, 1000) for _ in range(5)])';
    expect(run(code, undefined, { seed: 7 }).out).toBe(run(code, undefined, { seed: 7 }).out);
    expect(run(code, undefined, { seed: 7 }).out).not.toBe(run(code, undefined, { seed: 8 }).out);
    expect(run('import random\nprint(random.randint(1, 9))', undefined, { setup: 'import random\nrandom.randint = lambda a, b: 77' }).out).toBe('77\n');
    expect(run('import random\nprint(random.randint(1, 9))').out).not.toBe('77\n');
  });
  it('can be stepped through, in plain words', () => {
    const t = trace('n = int(input("Age? "))\nprint(n + 1)', { inputs: ['8'] });
    expect(t.steps[0].say).toBe('Show `Age? ` and wait for you to type an answer. `int()` turns that text into a number, which is stored in `n`.');
    expect(t.steps.at(-1)!.out).toBe('Age? 8\n9\n');
    expect(trace('n = input("Age? ")').ask).toBe('Age? ');
  });
});

describe('projects', () => {
  const grade = async (ex: Parameters<typeof testCode>[0], code: string) => (await testCode(ex, code, async (c, k, o) => run(c, k, o))).problem;
  it('has one for every unit', () => expect(projects.map(p => p.unit)).toEqual(units.map(u => u.id)));
  for (const p of projects) for (const [i, part] of p.parts.entries()) {
    it(`${p.id} ${i + 1}`, async () => {
      expect(await grade(asTask(part), part.solution)).toBeNull();
      expect(await grade(asTask(part), i ? p.parts[i - 1].solution : p.start), 'the part before must not be enough').not.toBeNull();
    });
  }
});

describe('weak spots', () => {
  for (const s of skills) it(s.id, () => {
    expect(stops.some(x => x.lesson.id === s.lesson)).toBe(true);
    for (const id of s.ids) expect(findPractice(id), id).toBeTruthy();
    for (const id of freshIds(s)) expect(findPractice(id), id).toBeTruthy();
    expect(run(s.code).kind).toBeNull();
    s.fresh.forEach(verify);
  });
});

describe('challenges', () => {
  it('has three for every unit, with unique ids', () => {
    for (const u of units) expect(challenges.filter(c => c.unit === u.id)).toHaveLength(3);
    expect(new Set([...challenges, ...projects].map(c => c.id)).size).toBe(challenges.length + projects.length);
  });
  for (const c of challenges) it(c.id, async () => {
    const t = asTask(c.parts[0]), grade = async (code: string) => (await testCode(t, code, async (a, k, o) => run(a, k, o))).problem;
    expect(await grade(c.parts[0].solution)).toBeNull();
    expect(await grade(c.start)).not.toBeNull();
    // Showing every answer at once must not pass where the program has to choose.
    if (c.parts[0].tests.length > 1) {
      const asks = c.parts[0].tests[0].inputs!.map(() => 'input()').join('\n');
      const first = c.parts[0].tests[0].has!.map(h => `print(${JSON.stringify(h)})`).join('\n');
      expect(await grade(`${asks}\n${first}`), 'the answer to the first test alone').not.toBeNull();
    }
  });
});

it('explains words with examples that run', () => {
  expect(glossary.map(g => g.word)).toEqual([...glossary.map(g => g.word)].sort((a, b) => a.localeCompare(b)));
  expect(glossary).toHaveLength(42);
  for (const g of glossary) if (g.code) expect(run(g.code).kind, g.word).toBeNull();
});

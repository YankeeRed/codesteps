import { describe, expect, it } from 'vitest';
import { findPractice, practiceIds, stops } from '../src/content';
import { whyNot } from '../src/content/whynot';
import { fillCode } from '../src/lib/grade';
import { whatWentWrong } from '../src/lib/why';

const all = stops.flatMap(s => practiceIds(s.lesson)).map(id => ({ id, ex: findPractice(id)! }));

describe('explaining a wrong answer', () => {
  it('has a reason for every wrong option', () => {
    const choices = all.filter(x => x.ex.t === 'choice');
    expect(Object.keys(whyNot).sort()).toEqual(choices.map(x => x.id).sort());
    for (const { id, ex } of choices) if (ex.t === 'choice') {
      expect(ex.options).toHaveLength(3);
      for (const o of ex.options.slice(1)) expect(whatWentWrong(ex, id, o).length, `${id} ${o}`).toBeGreaterThan(20);
    }
  });
  it('names the first blank that is wrong, for every wrong token', () => {
    for (const { id, ex } of all) if (ex.t === 'fill') for (const [i, b] of ex.blanks.entries()) for (const w of [...ex.extra, ...ex.blanks]) {
      if (w === b) continue;
      const mine = fillCode(ex.code, ex.blanks.map((x, j) => (j === i ? w : x)));
      const said = whatWentWrong(ex, id, mine);
      expect(said, `${id} ${w}`).toContain(`needs \`${b}\`, and you put in \`${w}\``);
      if (ex.blanks.length > 1) expect(said).toContain(`Blank ${i + 1}`);
    }
  });
  it('points at the first line out of place', () => {
    for (const { id, ex } of all) if (ex.t === 'order') expect(whatWentWrong(ex, id, [...ex.lines].reverse().join('\n'))).toContain(ex.lines[0]);
  });
  it('compares typed output', () => {
    const ex = { t: 'output' as const, code: '', answer: 'a\nb', why: '' };
    expect(whatWentWrong(ex, '', '"a"\n"b"')).toContain('quotes');
    expect(whatWentWrong(ex, '', 'A\nB')).toContain('capital');
    expect(whatWentWrong(ex, '', 'ab')).toContain('2 lines');
    expect(whatWentWrong(ex, '', 'a')).toContain('The next one is `b`');
    expect(whatWentWrong(ex, '', 'a\nc')).toBe('Line 2 of the output is `b`, not `c`.');
    expect(whatWentWrong(ex, '', 'a\nb\nc')).toContain('stops after');
  });
});

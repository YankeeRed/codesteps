import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Bug, Choice, Code, Fill, Order, Output, Practice } from '../content/types';
import { fillCode, sameOutput, testCode, type RunResult } from '../lib/grade';
import { runPython, warmUp } from '../runner';
import { AdviceBox } from './Advice';
import { Console, useProgram } from './Console';
import { Icon } from './icons';
import { useHelp } from './store';
import { CodeBlock, Rich, highlight } from './text';

export const Editor = lazy(() => import('./Editor'));

export type Result = { ok: boolean; why: string; answer?: string; /** What the learner answered, for explaining it. */ mine?: string };
/** `exam` hides the hints during a unit test. */
type Props<T> = { exam?: boolean; ex: T; id: string; result: Result | null; done: (r: Result) => void; aid?: ReactNode };

const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const Check = ({ ready, onClick, label = 'Check' }: { ready: boolean; onClick: () => void; label?: string }) => (
  <footer className="foot"><button className="btn go" id="check" disabled={!ready} onClick={onClick}>{label}</button></footer>
);

function ChoiceEx({ ex, result, done, aid }: Props<Choice>) {
  const options = useMemo(() => shuffle(ex.options), [ex]);
  const [pick, setPick] = useState<string | null>(null);
  return (
    <>
      <h1><Rich>{ex.ask}</Rich></h1>
      {aid}
      {ex.code && <CodeBlock code={ex.code} />}
      <div className="options">
        {options.map(o => (
          <button key={o} aria-pressed={pick === o} disabled={!!result} onClick={() => setPick(o)}
            className={`option ${result ? (o === ex.options[0] ? 'right' : o === pick ? 'wrong' : '') : ''}`}><Rich>{o}</Rich></button>
        ))}
      </div>
      {!result && <Check ready={pick !== null} onClick={() => done({ ok: pick === ex.options[0], why: ex.why, answer: ex.options[0], mine: pick! })} />}
    </>
  );
}

function OutputEx({ ex, result, done, aid }: Props<Output>) {
  const [text, setText] = useState('');
  const rows = ex.answer.split('\n').length;
  return (
    <>
      <h1>What will this print?</h1>
      {aid}
      <CodeBlock code={ex.code} />
      <label className="field" htmlFor="output">{rows > 1 ? 'Type the output, one line per print' : 'Type the output'}
        <textarea id="output" rows={Math.max(2, rows)} value={text} disabled={!!result} onChange={e => setText(e.target.value)}
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} />
      </label>
      {!result && <Check ready={text.trim() !== ''} onClick={() => done({ ok: sameOutput(text, ex.answer), why: ex.why, answer: ex.answer, mine: text })} />}
    </>
  );
}

function FillEx({ ex, result, done, aid }: Props<Fill>) {
  const bank = useMemo(() => shuffle([...ex.blanks, ...ex.extra]), [ex]);
  const [picks, setPicks] = useState<(number | null)[]>(ex.blanks.map(() => null));
  const put = (i: number) => setPicks(ps => { const at = ps.indexOf(null); return at < 0 ? ps : ps.map((p, j) => (j === at ? i : p)); });
  const right = fillCode(ex.code, ex.blanks);
  const mine = fillCode(ex.code, picks.map(i => (i === null ? '___' : bank[i])));
  let n = -1;
  return (
    <>
      <h1><Rich>{ex.ask}</Rich></h1>
      {aid}
      <pre className="code"><code>{ex.code.split(/(___)/).map((part, k) => {
        if (part !== '___') return <span key={k}>{highlight(part)}</span>;
        const at = ++n, i = picks[at];
        return <button key={k} className={`blank ${i === null ? '' : 'full'}`} disabled={!!result || i === null} aria-label={i === null ? `Blank ${at + 1}, empty` : `Remove ${bank[i]}`}
          onClick={() => setPicks(ps => ps.map((p, j) => (j === at ? null : p)))}>{i === null ? '\u00a0\u00a0\u00a0\u00a0' : bank[i]}</button>;
      })}</code></pre>
      <p className="aim">It should print <code>{ex.out}</code></p>
      <div className="bank">
        {bank.map((b, i) => <button key={i} className="token" disabled={!!result || picks.includes(i) || !picks.includes(null)} onClick={() => put(i)}>{b}</button>)}
      </div>
      {!result && <Check ready={!picks.includes(null)} onClick={() => done({ ok: mine === right, why: ex.why, answer: right, mine })} />}
    </>
  );
}

function OrderEx({ ex, result, done, aid }: Props<Order>) {
  const bank = useMemo(() => {
    let s = shuffle(ex.lines);
    while (s.join() === ex.lines.join()) s = shuffle(ex.lines);
    return s;
  }, [ex]);
  const [picks, setPicks] = useState<string[]>([]);
  return (
    <>
      <h1><Rich>{ex.ask}</Rich></h1>
      {aid}
      <p className="aim">Tap the lines in the right order. Tap a placed line to take it back.</p>
      <ol className="placed">
        {ex.lines.map((_, i) => (
          <li key={i}>{picks[i] === undefined ? <span className="slot" /> :
            <button className="line" disabled={!!result} onClick={() => setPicks(ps => ps.filter((_, j) => j !== i))}>{highlight(picks[i])}</button>}</li>
        ))}
      </ol>
      <div className="pool">
        {bank.filter(l => !picks.includes(l)).map(l => <button key={l} className="line" onClick={() => setPicks(ps => [...ps, l])}>{highlight(l)}</button>)}
      </div>
      {!result && <Check ready={picks.length === ex.lines.length} onClick={() => done({ ok: picks.join('\n') === ex.lines.join('\n'), why: ex.why, answer: ex.lines.join('\n'), mine: picks.join('\n') })} />}
    </>
  );
}

function BugEx({ ex, result, done, aid }: Props<Bug>) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <h1><Rich>{ex.ask}</Rich></h1>
      {aid}
      <ol className="buglines">
        {ex.code.split('\n').map((l, i) => (
          <li key={i}><button aria-pressed={pick === i} disabled={!!result} onClick={() => setPick(i)}
            className={`line ${result ? (i === ex.line ? 'right' : i === pick ? 'wrong' : '') : ''}`}><i>{i + 1}</i>{l ? highlight(l) : ' '}</button></li>
        ))}
      </ol>
      {!result && <Check ready={pick !== null} onClick={() => done({ ok: pick === ex.line, why: ex.why, answer: `Line ${ex.line + 1}: ${ex.fix.trim()}`, mine: String(pick) })} />}
    </>
  );
}

export const Terminal = ({ run, code }: { run: RunResult; code: string }) => (
  <>
  {run.kind && <AdviceBox run={run} code={code} />}
  {(run.out || !run.kind) && <div className="terminal" role="status">
    <b>Output</b>
    <pre tabIndex={0}>{run.out || '(nothing printed)'}</pre>
  </div>}
  </>
);

function CodeEx({ ex, exam, id, result, done, aid }: Props<Code>) {
  const help = useHelp();
  const [code, setCode] = useState(ex.starter);
  const { ran: run, busy, setRan: setRun, setBusy, start, answer } = useProgram();
  const [tip, setTip] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [shown, setShown] = useState(false);
  useEffect(() => { warmUp(); }, []);

  const exec = async (check: boolean) => {
    if (busy || result) return;
    setTip(null);
    if (!check) { await start(code); return; }
    setBusy(true);
    const { run: r, problem } = await testCode(ex, code, runPython);
    setRun({ result: r, code, inputs: [], seed: 0 });
    setBusy(false);
    if (problem) {
      setFails(f => f + 1);
      if (exam && fails === 2) return done({ ok: false, answer: ex.solution, mine: code, why: 'That was the third try. This is one way to solve it.' });
      if (!r.kind) setTip(problem);
    } else {
      done({ ok: !shown, why: shown ? 'You looked at the answer, so this one will come back once more.' : 'Your code does exactly what was asked.' });
    }
  };

  return (
    <>
      <h1><Rich>{ex.ask}</Rich></h1>
      {aid}
      <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
        <Editor value={code} onChange={setCode} onRun={() => exec(false)} label="Your Python code" />
      </Suspense>
      {busy && !run?.inputs.length && <p className="aim" role="status">Running… The first run takes a few seconds.</p>}
      {tip && <p className="tip" role="status"><Rich>{tip}</Rich></p>}
      {run && (!busy || run.inputs.length > 0) && <Console ran={run} busy={busy} answer={t => void answer(t)} />}
      {!busy && run && !(exam && !result) && <div className="more"><button className="link" onClick={() => help({ kind: 'steps', code, ex, id, inputs: run.inputs, seed: run.seed })}>Step through my code</button>{!result && <button className="link" onClick={() => help({ kind: 'hints', ex, id })}>Give me a hint</button>}</div>}
      {tip && ex.out !== undefined && <div className="terminal want"><b>Expected</b><pre tabIndex={0}>{ex.out}</pre></div>}
      {!exam && fails >= 2 && !shown && !result && <button className="link" onClick={() => { setShown(true); setCode(ex.solution); setTip(null); setRun(null); }}>Show me the answer</button>}
      {!result && (
        <footer className="foot two">
          <button className="btn" disabled={busy} onClick={() => exec(false)}><Icon name="play" size={18} />Run</button>
          <button className="btn go" id="check" disabled={busy} onClick={() => exec(true)}>Check</button>
        </footer>
      )}
    </>
  );
}

export function Exercise(props: Props<Practice>) {
  const { ex, ...rest } = props;
  switch (ex.t) {
    case 'choice': return <ChoiceEx ex={ex} {...rest} />;
    case 'output': return <OutputEx ex={ex} {...rest} />;
    case 'fill': return <FillEx ex={ex} {...rest} />;
    case 'order': return <OrderEx ex={ex} {...rest} />;
    case 'bug': return <BugEx ex={ex} {...rest} />;
    case 'code': return <CodeEx ex={ex} {...rest} />;
  }
}

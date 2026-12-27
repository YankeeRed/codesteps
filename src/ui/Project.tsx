import { Suspense, useEffect, useState } from 'react';
import { asTask, type Project as Plan } from '../content/projects';
import { testCode, type RunResult } from '../lib/grade';
import * as P from '../lib/progress';
import { play } from '../lib/sound';
import { runPython, warmUp } from '../runner';
import { AdviceBox } from './Advice';
import { Console, useProgram } from './Console';
import { Editor } from './Exercise';
import { Goat } from './Goat';
import { Icon } from './icons';
import { goHome, useHelp, useStore } from './store';
import { CodeBlock, Rich } from './text';

/** Builds one program over several parts. The code is saved with every change. */
export function Project({ plan }: { plan: Plan }) {
  const { p, set } = useStore();
  const help = useHelp();
  const mine = p.projects[plan.id] ?? { part: 0, code: plan.start, done: false };
  const { part, code } = mine;
  const step = plan.parts[part];
  const { ran, busy, setRan, setBusy, start, answer } = useProgram();
  const [tip, setTip] = useState<{ text: string; run: RunResult; code: string } | null>(null);
  const [aid, setAid] = useState(0);
  const [won, setWon] = useState(false);
  const [sure, setSure] = useState(false);
  useEffect(() => { warmUp(); }, []);
  const save = (change: Partial<typeof mine>) => set(q => ({ ...q, projects: { ...q.projects, [plan.id]: { ...(q.projects[plan.id] ?? mine), ...change } } }));

  const run = () => { if (!busy) { setTip(null); void start(code); } };
  const check = async () => {
    if (busy) return;
    setBusy(true); setRan(null); setTip(null);
    const r = await testCode(asTask(step), code, runPython);
    setBusy(false);
    if (r.problem) { void play('wrong'); setTip({ text: r.problem, run: r.run, code }); return; }
    const last = part + 1 === plan.parts.length;
    void play(last ? 'done' : 'right');
    // Building it a second time is for fun, without XP.
    if (!mine.done) set(q => P.addXp(q, last ? 30 : 10));
    setWon(true);
  };
  const next = () => {
    save({ part: part + 1, ...(part + 1 === plan.parts.length ? { done: true } : {}) });
    setWon(false); setAid(0); setRan(null); setTip(null);
  };

  return (
    <div className="session">
      <header className="bar">
        <button className="icon" aria-label="Leave. Your program is saved" onClick={goHome}><Icon name="close" /></button>
        <div className="progress" role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={plan.parts.length} aria-valuenow={part}><i style={{ width: `${((part + (won ? 1 : 0)) / plan.parts.length) * 100}%` }} /></div>
        {step && <span className="stat">{part + 1}/{plan.parts.length}</span>}
      </header>
      <main className="work"><div className="col" key={part}>
        <p className="again extra">Project: {plan.title}</p>
        {step ? (
          <>
            <h1>{step.title}</h1>
            {step.body.split('\n\n').map((t, i, all) => <p key={i} className={i === all.length - 1 ? 'goal' : ''}><Rich>{t}</Rich></p>)}
          </>
        ) : (
          <aside className="aid"><Goat mood="cheer" size={64} /><div><b>You built this</b><p>It is yours now. Run it, change it, and see what happens. Some ideas:</p>
            <ul>{plan.ideas.map(i => <li key={i}><Rich>{i}</Rich></li>)}</ul></div></aside>
        )}
        <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
          <Editor value={code} onChange={c => save({ code: c })} onRun={run} label="Your program" />
        </Suspense>
        {busy && !ran && <p className="aim" role="status">Running… The first run takes a few seconds.</p>}
        {ran && <Console ran={ran} busy={busy} answer={t => void answer(t)} />}
        {tip && (tip.run.kind ? <><AdviceBox run={tip.run} code={tip.code} />{tip.run.plain && <Printed run={tip.run} />}</>
          : <><p className="tip" role="status"><Rich>{tip.text}</Rich></p><Printed run={tip.run} /></>)}
        {step && aid > 0 && <aside className="aid"><Goat size={48} /><div><b>Hint</b><p><Rich>{step.hint}</Rich></p></div></aside>}
        {step && aid > 1 && <div className="part"><p className="label">One way to do it. Try typing it yourself.</p><CodeBlock code={step.solution.trimEnd()} /></div>}
        <div className="more">
          {step && !won && aid < 2 && <button className="link" onClick={() => setAid(aid + 1)}>{aid ? 'Show me one way' : 'Give me a hint'}</button>}
          {ran && !busy && <button className="link" onClick={() => help({ kind: 'steps', code: ran.code, inputs: ran.inputs, seed: ran.seed })}>Step through my code</button>}
          {!step && !sure && <button className="link" onClick={() => setSure(true)}>Build it again from the start</button>}
        </div>
        {sure && <div className="sure"><p>This replaces your program with an empty one.</p><button className="btn bad" onClick={() => { save({ part: 0, code: plan.start }); setSure(false); setRan(null); }}>Start again</button><button className="link" onClick={() => setSure(false)}>Keep it</button></div>}
        {!won && (
          <footer className={step ? 'foot two' : 'foot'}>
            <button className={step ? 'btn' : 'btn go'} disabled={busy} onClick={run}><Icon name="play" size={18} />Run</button>
            {step && <button className="btn go" id="check" disabled={busy} onClick={() => void check()}>Check</button>}
          </footer>
        )}
      </div></main>
      {won && (
        <footer className="verdict ok" role="alert"><div className="col">
          <div className="say"><Goat mood="cheer" size={72} /><div><h2>{part + 1 === plan.parts.length ? 'Finished!' : 'It works'}</h2>
            <p>{part + 1 === plan.parts.length ? 'You wrote a whole program.' : `Next: ${plan.parts[part + 1].title}`}{!mine.done && ` You earned ${part + 1 === plan.parts.length ? 30 : 10} XP.`}</p></div></div>
          <button className="btn" id="next" autoFocus onClick={next}>Continue</button>
        </div></footer>
      )}
    </div>
  );
}

const Printed = ({ run }: { run: RunResult }) => (run.plain.trim() ? <div className="terminal"><b>Output of the test</b><pre tabIndex={0}>{run.plain}</pre></div> : null);

import { useEffect, useRef, useState } from 'react';
import { findPractice, isPractice, stops } from '../content';
import type { Item, Learn, Practice } from '../content/types';
import { walks, type Walk } from '../content/walks';
import * as P from '../lib/progress';
import { play } from '../lib/sound';
import { runPython, warmUp } from '../runner';
import type { RunResult } from '../lib/grade';
import { Exercise, Terminal, type Result } from './Exercise';
import { Goat } from './Goat';
import { HelpButton, topicOf, workingCode } from './Help';
import { Icon } from './icons';
import { go, goHome, useHelp, useStore } from './store';
import { CodeBlock, Rich, highlight } from './text';

/** `reminder` marks a guided question: it shows the idea just taught and costs no heart. */
type Step = { id: string; item: Item | Walk; again?: boolean; reminder?: Learn };
const isTask = (item: Item | Walk): item is Practice => item.t !== 'walk' && isPractice(item);

/** Learn the idea, build something together, answer with a reminder, then work alone. */
function lessonSteps(id: string): Step[] {
  const { items } = stops.find(s => s.lesson.id === id)!.lesson;
  const steps = items.map((item, i): Step => {
    const before = items[i - 1];
    return { id: `${id}/${i}`, item, reminder: before?.t === 'learn' ? before : undefined };
  });
  return [steps[0], { id: `${id}/walk`, item: walks[id] }, ...steps.slice(1)];
}

/** Missed exercises first; with none, a mix from finished lessons. */
function reviewSteps(p: P.Progress): Step[] {
  let ids = p.missed.slice(0, 8);
  if (!ids.length) {
    ids = stops.filter(s => s.lesson.id in p.done)
      .flatMap(s => s.lesson.items.flatMap((it, i) => (isPractice(it) && it.t !== 'code' ? [`${s.lesson.id}/${i}`] : [])))
      .map(id => [Math.random(), id] as const).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
  }
  return ids.map(id => ({ id, item: findPractice(id)! }));
}

export function Session({ lesson }: { lesson: string | null }) {
  const { p, set } = useStore();
  const help = useHelp();
  const [steps, setSteps] = useState(() => (lesson ? lessonSteps(lesson) : reviewSteps(p)));
  const [repeat] = useState(() => !!lesson && lesson in p.done);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [slips, setSlips] = useState(0);
  const [asking, setAsking] = useState(false);
  const [end, setEnd] = useState<{ xp: number; share: number } | null>(null);
  const [out, setOut] = useState(() => !!lesson && !(lesson in p.done) && P.heartsNow(p) === 0);
  const body = useRef<HTMLElement>(null);
  const hearts = P.heartsNow(p);
  const usesHearts = !!lesson && !repeat;
  const step = steps[at];

  useEffect(() => { body.current?.scrollTo(0, 0); }, [at]);

  useEffect(() => {
    const back = (e: Event) => { if (!end && !out && at > 0) { e.preventDefault(); setAsking(a => !a); } };
    window.addEventListener('app-back', back);
    return () => window.removeEventListener('app-back', back);
  }, [end, out, at]);

  const finish = () => {
    const total = steps.filter(s => !s.again && isTask(s.item)).length;
    const right = total - slips;
    const xp = lesson ? P.lessonXp(right, repeat) : 5 + right;
    const share = total ? right / total : 1;
    set(q => {
      const r = P.addXp(q, xp);
      return lesson ? { ...r, done: { ...r.done, [lesson]: Math.max(r.done[lesson] ?? 0, share) } } : P.gainHeart(r);
    });
    void play('done');
    setEnd({ xp, share });
  };

  const next = () => {
    if (usesHearts && result && !result.ok && P.heartsNow(p) === 0) return setOut(true);
    setResult(null);
    if (at + 1 < steps.length) setAt(at + 1);
    else finish();
  };

  const done = (r: Result) => {
    void play(r.ok ? 'right' : 'wrong');
    setResult(r);
    if (r.ok) {
      if (!lesson || step.again) set(q => ({ ...q, missed: q.missed.filter(id => id !== step.id) }));
      return;
    }
    if (!step.again) setSlips(n => n + 1);
    setSteps(s => [...s, { ...step, again: true }]);
    set(q => {
      const r2 = q.missed.includes(step.id) ? q : { ...q, missed: [...q.missed, step.id] };
      // Guided questions and writing code are for trying things out, so they never cost a heart.
      return usesHearts && !step.reminder && step.item.t !== 'code' ? P.loseHeart(r2) : r2;
    });
  };

  // Enter checks or continues, except while typing or on another button.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== 'Enter' || asking || document.querySelector('.sheet') || el.closest('textarea, .editor') || (el.tagName === 'BUTTON' && !el.classList.contains('option') && !el.classList.contains('token'))) return;
      const b = document.getElementById('next') ?? document.getElementById('check');
      if (b && !(b as HTMLButtonElement).disabled) { e.preventDefault(); b.click(); }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [asking]);

  if (out) return <OutOfHearts />;
  if (end) return <Finished {...end} lesson={lesson} />;
  if (!step) {
    return (
      <main className="screen center">
        <Goat size={130} /><h1>Nothing to review yet</h1><p>Finish a lesson and come back to practise it.</p>
        <button className="btn go" onClick={goHome}>Back to the trail</button>
      </main>
    );
  }

  return (
    <div className="session">
      <header className="bar">
        <button className="icon" aria-label="Leave" onClick={() => (at === 0 ? goHome() : setAsking(true))}><Icon name="close" /></button>
        <div className="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at}><i style={{ width: `${((at + (result?.ok ? 1 : 0)) / steps.length) * 100}%` }} /></div>
        {step && isTask(step.item) && !result && <HelpButton ex={step.item} id={step.id} />}
        {usesHearts && <span className="stat heart" aria-label={`${hearts} hearts left`}><Icon name="heart" />{hearts}</span>}
      </header>
      <main className="work" ref={body}>
        <div className="col" key={at}>
          {step.again && <p className="again"><Icon name="repeat" size={18} />Try this one again</p>}
          {isTask(step.item)
            ? <Exercise ex={step.item} id={step.id} result={result} done={done} aid={!result && <Aid step={step} />} />
            : step.item.t === 'walk' ? <Together walk={step.item} next={next} />
            : <>
                <h1>{step.item.title}</h1>
                <p className="lead"><Rich>{step.item.body}</Rich></p>
                {step.item.code && <CodeBlock code={step.item.code} steps />}
                <footer className="foot"><button className="btn go" id="next" onClick={next}>Got it</button></footer>
              </>}
        </div>
      </main>
      {result && (
        <footer className={`verdict ${result.ok ? 'ok' : 'no'}`} role="alert">
          <div className="col">
            <div className="say">
              <Goat mood={result.ok ? 'cheer' : 'sad'} size={72} />
              <div>
                <h2>{result.ok ? 'Correct' : 'Not quite'}</h2>
                {!result.ok && result.answer && <pre tabIndex={0}>{result.answer}</pre>}
                <p><Rich>{result.why}</Rich></p>
              </div>
            </div>
            <div className="more">
              {isTask(step.item) && workingCode(step.item) && <button className="link" onClick={() => help({ kind: 'steps', code: workingCode(step.item as Practice)! })}>{step.item.t === 'bug' ? 'Step through the fix' : 'Step through the code'}</button>}
              <button className="link" onClick={() => help({ kind: 'topic', id: step.id })}>Learn more</button>
            </div>
            <button className="btn" id="next" onClick={next}>Continue</button>
          </div>
        </footer>
      )}
      {asking && (
        <div className="veil"><div className="dialog" role="alertdialog" aria-label="Leave this lesson?">
          <Goat mood="sad" size={90} /><h2>Leave this lesson?</h2><p>You will lose your progress in it.</p>
          <button className="btn go" autoFocus onClick={() => setAsking(false)}>Keep learning</button>
          <button className="link" onClick={goHome}>Leave</button>
        </div></div>
      )}
    </div>
  );
}

/** Support shown under a question while the learner is not yet on their own. */
function Aid({ step }: { step: Step }) {
  const { item, reminder } = step;
  const start = item.t === 'code' ? topicOf(step.id).hints[0] : null;
  if (!start && !reminder) return null;
  return (
    <aside className="aid">
      <Goat size={48} />
      <div>
        <b>{start ? 'How to start' : 'Remember'}</b>
        <p><Rich>{start ?? reminder!.body}</Rich></p>
        {!start && <p className="free">This one does not cost a heart.</p>}
      </div>
    </aside>
  );
}

/** Builds a program with the learner, a part at a time, then runs it. */
function Together({ walk, next }: { walk: Walk; next: () => void }) {
  const [at, setAt] = useState(0);
  const [run, setRun] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const help = useHelp();
  const end = useRef<HTMLDivElement>(null);
  const code = walk.parts.map(p => p[0]).join('\n');
  const built = at === walk.parts.length - 1;
  useEffect(() => { warmUp(); }, []);
  useEffect(() => { if (at || run) end.current?.scrollIntoView({ block: 'end' }); }, [at, run]);
  const exec = async () => { setBusy(true); setRun(await runPython(code)); setBusy(false); };
  let line = 0;
  return (
    <>
      <p className="again together">Let’s do one together</p>
      <h1><Rich>{walk.goal}</Rich></h1>
      <ol className="listing whole">
        {walk.parts.slice(0, at + 1).flatMap(([c], i) => c.split('\n').map(l => {
          line++;
          return <li key={line} className={i === at && !run ? 'now' : ''}><i>{line}</i><code>{highlight(l)}</code></li>;
        }))}
      </ol>
      {run ? <Terminal run={run} code={code} /> : (
        <aside className="aid" role="status"><Goat size={48} /><div><p><Rich>{walk.parts[at][1]}</Rich></p></div></aside>
      )}
      {run && <button className="link" onClick={() => help({ kind: 'steps', code })}>Watch it run step by step</button>}
      <div ref={end} />
      <footer className="foot two">
        <button className="btn" disabled={at === 0 || busy} onClick={() => (run ? setRun(null) : setAt(at - 1))}>Back</button>
        {run ? <button className="btn go" id="next" onClick={next}>My turn</button>
          : built ? <button className="btn go" id="next" disabled={busy} onClick={exec}>{busy ? 'Running…' : 'Run it'}</button>
          : <button className="btn go" id="next" onClick={() => setAt(at + 1)}>Next line</button>}
      </footer>
    </>
  );
}

function OutOfHearts() {
  const { p } = useStore();
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 5000); return () => clearInterval(t); }, []);
  const hearts = P.heartsNow(p);
  const canReview = p.missed.length > 0 || Object.keys(p.done).length > 0;
  return (
    <main className="screen center">
      <Goat mood={hearts ? 'happy' : 'sad'} size={130} />
      <h1>{hearts ? 'You have a heart again' : 'You are out of hearts'}</h1>
      <p>{hearts ? 'Head back to the trail and carry on.' : `The next one arrives in ${Math.ceil(P.nextHeartMs(p) / 60000)} minutes. A short review earns one now.`}</p>
      {!hearts && canReview && <button className="btn go" onClick={() => location.replace('#review')}>Review and earn a heart</button>}
      <button className={hearts ? 'btn go' : 'link'} onClick={goHome}>Back to the trail</button>
    </main>
  );
}

function Finished({ xp, share, lesson }: { xp: number; share: number; lesson: string | null }) {
  const { p } = useStore();
  const today = p.days[P.dayKey(new Date())] ?? 0;
  const days = P.streak(p);
  const last = P.currentIndex(p) === -1;
  return (
    <main className="screen center done">
      <Goat mood="cheer" size={170} />
      <h1>{!lesson ? 'Review finished' : last ? 'You reached the summit' : 'Lesson complete'}</h1>
      <dl className="tally">
        <div><dt>XP earned</dt><dd>{xp}</dd></div>
        <div><dt>Right first time</dt><dd>{Math.round(share * 100)}%</dd></div>
        <div><dt>Day streak</dt><dd>{days}</dd></div>
      </dl>
      <p>{today >= p.goal ? `Daily goal reached: ${today} of ${p.goal} XP.` : `${p.goal - today} XP to go for today's goal.`}{!lesson && ' You earned a heart.'}</p>
      <button className="btn go" id="next" autoFocus onClick={goHome}>Continue</button>
      {lesson && p.missed.length > 0 && <button className="link" onClick={() => go('review')}>Review {p.missed.length} {p.missed.length === 1 ? 'mistake' : 'mistakes'}</button>}
    </main>
  );
}

import { useEffect, useRef, useState } from 'react';
import { extraOf, findPractice, isPractice, practiceIds, stops, units } from '../content';
import { skillOf, freshIds } from '../content/skills';
import type { Item, Learn, Practice, Unit } from '../content/types';
import { projectOf } from '../content/projects';
import { walks, type Walk } from '../content/walks';
import * as P from '../lib/progress';
import { play } from '../lib/sound';
import { runPython, warmUp } from '../runner';
import type { RunResult } from '../lib/grade';
import { Exercise, Terminal, type Result } from './Exercise';
import { Goat } from './Goat';
import { rightCode, whatWentWrong } from '../lib/why';
import { HelpButton, topicOf } from './Help';
import { Icon } from './icons';
import { go, goHome, useHelp, useStore } from './store';
import { CodeBlock, Rich, highlight } from './text';

/** `reminder` marks a guided question: it shows the idea just taught and costs no heart. */
type Step = { id: string; item: Item | Walk; again?: boolean; reminder?: Learn; extra?: boolean };
const isTask = (item: Item | Walk): item is Practice => item.t !== 'walk' && isPractice(item);

/** Learn the idea, build something together, answer with a reminder, work alone, practise more, then write code. */
function lessonSteps(id: string): Step[] {
  const { items } = stops.find(s => s.lesson.id === id)!.lesson;
  const steps = items.map((item, i): Step => {
    const before = items[i - 1];
    return { id: `${id}/${i}`, item, reminder: before?.t === 'learn' ? before : undefined };
  });
  // Two questions, then a line of your own, twice.
  const order = [0, 1, 4, 2, 3, 5];
  const more = order.map((i): Step => ({ id: `${id}/x${i}`, item: extraOf(id)[i], extra: true }));
  return [steps[0], { id: `${id}/walk`, item: walks[id] }, ...steps.slice(1, -1), ...more, steps.at(-1)!];
}

/** Missed exercises first; with none, a mix from finished lessons. */
function reviewSteps(p: P.Progress): Step[] {
  let ids = p.missed.slice(0, 8);
  if (!ids.length) {
    ids = stops.filter(s => s.lesson.id in p.done)
      .flatMap(s => practiceIds(s.lesson).filter(id => findPractice(id)!.t !== 'code'))
      .map(id => [Math.random(), id] as const).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
  }
  return toSteps(ids);
}
const toSteps = (ids: string[]): Step[] => ids.map(id => ({ id, item: findPractice(id)! }));

/** The idea told in a new way, fresh questions, then the ones that went wrong before. */
function weakSteps(id: string, p: P.Progress): Step[] {
  const s = skillOf(id)!, learn: Learn = { t: 'learn', title: s.title, body: s.idea, code: s.code };
  const old = p.missed.filter(m => s.ids.includes(m)).slice(0, 2);
  return [{ id: `${s.lesson}/idea`, item: learn }, ...toSteps(freshIds(s)).map((x, i) => (i ? x : { ...x, reminder: learn })), ...toSteps(old)];
}

/** A question answered wrongly, and what was answered. */
type Miss = { id: string; mine?: string };

/** What is being played. `test` holds a unit id. */
export type Play = { kind: 'lesson' | 'test' | 'weak'; id: string } | { kind: 'daily' | 'review' };

export function Session({ play: mode }: { play: Play }) {
  const lesson = mode.kind === 'lesson' ? mode.id : null;
  const test = mode.kind === 'test' ? units.find(u => u.id === mode.id)! : null;
  const { p, set } = useStore();
  const help = useHelp();
  const [steps, setSteps] = useState(() => (lesson ? lessonSteps(lesson) : test ? toSteps(P.testIds(test.id)) : mode.kind === 'daily' ? toSteps(P.dailyIds(p)) : mode.kind === 'weak' ? weakSteps(mode.id, p) : reviewSteps(p)));
  const [repeat] = useState(() => !!lesson && lesson in p.done);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [wrong, setWrong] = useState<Miss[]>([]);
  const [begun, setBegun] = useState(!test);
  const [asking, setAsking] = useState(false);
  const [end, setEnd] = useState<{ xp: number; share: number } | null>(null);
  const [out, setOut] = useState(() => !!lesson && !(lesson in p.done) && P.heartsNow(p) === 0);
  const body = useRef<HTMLElement>(null);
  const hearts = P.heartsNow(p);
  const usesHearts = !!lesson && !repeat;
  const step = steps[at];
  const specific = result && !result.ok && result.mine !== undefined && step && isTask(step.item) ? whatWentWrong(step.item, step.id, result.mine) : '';
  const leave = `Leave this ${lesson ? 'lesson' : test ? 'test' : mode.kind === 'weak' ? 'practice' : 'review'}?`;

  useEffect(() => { body.current?.scrollTo(0, 0); }, [at]);

  useEffect(() => {
    const back = (e: Event) => { if (!end && !out && at > 0) { e.preventDefault(); setAsking(a => !a); } };
    window.addEventListener('app-back', back);
    return () => window.removeEventListener('app-back', back);
  }, [end, out, at]);

  const finish = () => {
    const total = steps.filter(s => !s.again && isTask(s.item)).length;
    const right = total - wrong.length;
    const share = total ? right / total : 1;
    const firstPass = !!test && share >= P.TEST_PASS && !P.passed(p, test.id);
    const xp = lesson ? P.lessonXp(right, repeat) : (firstPass ? 25 : 5) + right;
    set(q => {
      const r = P.addXp(q, xp);
      if (test) return { ...r, tests: { ...r.tests, [test.id]: Math.max(r.tests[test.id] ?? 0, share) } };
      if (mode.kind === 'daily') return P.gainHeart({ ...r, daily: P.dayKey(new Date()) });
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
    if (!step.again) set(q => P.addSlips(P.remember(q, step.id, r.ok), step.id, r.ok, mode.kind === 'weak'));
    if (r.ok) {
      if (!lesson || step.again) set(q => ({ ...q, missed: q.missed.filter(id => id !== step.id) }));
      return;
    }
    if (!step.again) setWrong(w => [...w, { id: step.id, mine: r.mine }]);
    // A test asks each question once.
    if (!test) setSteps(s => [...s, { ...step, again: true }]);
    set(q => {
      const r2 = q.missed.includes(step.id) ? q : { ...q, missed: [...q.missed, step.id] };
      // Guided questions and writing code are for trying things out, so they never cost a heart. Nor does the extra practice.
      return usesHearts && !step.reminder && !step.extra && step.item.t !== 'code' ? P.loseHeart(r2) : r2;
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
  if (end) return test ? <TestResult {...end} unit={test} steps={steps} wrong={wrong} /> : <Finished {...end} mode={mode} />;
  if (!step) {
    return (
      <main className="screen center">
        <Goat size={130} /><h1>Nothing to review right now</h1><p>{Object.keys(p.done).length ? 'You are up to date. Questions come back when it is time to refresh them.' : 'Finish a lesson and come back to practise it.'}</p>
        <button className="btn go" onClick={goHome}>Back to the trail</button>
      </main>
    );
  }

  if (test && !begun) {
    return (
      <main className="screen center">
        <Goat size={130} /><h1>Unit test: {test.title}</h1>
        <p>{steps.length} questions from all {test.lessons.length} lessons of this unit. Get {Math.ceil(steps.length * P.TEST_PASS)} right to pass.</p>
        <p>There are no hints, but Bit still explains errors in your code. You get three tries at the coding task, and no hearts are lost. You can take the test again whenever you like.</p>
        <button className="btn go" id="next" autoFocus onClick={() => setBegun(true)}>Start the test</button>
        <button className="link" onClick={goHome}>Not now</button>
      </main>
    );
  }

  return (
    <div className="session">
      <header className="bar">
        <button className="icon" aria-label="Leave" onClick={() => (at === 0 ? goHome() : setAsking(true))}><Icon name="close" /></button>
        <div className="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at}><i style={{ width: `${((at + (result?.ok ? 1 : 0)) / steps.length) * 100}%` }} /></div>
        {step && isTask(step.item) && !result && !test && <HelpButton ex={step.item} id={step.id} />}
        {usesHearts && <span className="stat heart" aria-label={`${hearts} hearts left`}><Icon name="heart" />{hearts}</span>}
      </header>
      <main className="work" ref={body}>
        <div className="col" key={at}>
          {step.extra && !step.again && <p className="again extra">{usesHearts ? (step.item.t === 'code' ? 'Your turn to write. No hearts lost here' : 'Extra practice. No hearts lost here') : (step.item.t === 'code' ? 'Your turn to write' : 'Extra practice')}</p>}
          {step.again && <p className="again"><Icon name="repeat" size={18} />Try this one again</p>}
          {isTask(step.item)
            ? <Exercise ex={step.item} id={step.id} result={result} done={done} exam={!!test} aid={!result && !test && <Aid step={step} />} />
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
                {specific && <p><Rich>{specific}</Rich></p>}
                <p><Rich>{result.why}</Rich></p>
              </div>
            </div>
            <div className="more">
              {result.ok && isTask(step.item) && step.item.t !== 'code' && rightCode(step.item) && <button className="link" onClick={() => help({ kind: 'steps', code: rightCode(step.item as Practice)! })}>{step.item.t === 'bug' ? 'Step through the fix' : 'Step through the code'}</button>}
              <button className="link" onClick={() => help({ kind: 'why', ex: step.item as Practice, id: step.id, mine: result.ok ? undefined : result.mine })}>{result.ok ? 'Learn more' : 'Show me what went wrong'}</button>
            </div>
            <button className="btn" id="next" onClick={next}>Continue</button>
          </div>
        </footer>
      )}
      {asking && (
        <div className="veil"><div className="dialog" role="alertdialog" aria-label={leave}>
          <Goat mood="sad" size={90} /><h2>{leave}</h2><p>{lesson || test ? 'You will lose your progress in it.' : 'The questions you answered are saved.'}</p>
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
  const start = item.t === 'code' ? item.hint ?? topicOf(step.id).hints[0] : null;
  if (!start && !reminder) return null;
  return (
    <aside className="aid">
      <Goat size={48} />
      <div>
        <b>{start ? 'How to start' : 'Remember'}</b>
        <p><Rich>{start ?? reminder!.body}</Rich></p>
        {!start && !step.id.includes('.') && <p className="free">This one does not cost a heart.</p>}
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

/** The score, and which lessons to go over again. */
function TestResult({ xp, share, unit, steps, wrong }: { xp: number; share: number; unit: Unit; steps: Step[]; wrong: Miss[] }) {
  const help = useHelp();
  const pass = share >= P.TEST_PASS;
  const rows = unit.lessons.map(l => {
    const mine = steps.filter(s => s.id.split('/')[0] === l.id);
    return { l, of: mine.length, right: mine.filter(s => !wrong.some(w => w.id === s.id)).length, missed: wrong.filter(w => w.id.split('/')[0] === l.id) };
  });
  const weak = rows.some(r => r.right < r.of);
  return (
    <main className="screen center done">
      <Goat mood={pass ? 'cheer' : 'happy'} size={130} />
      <h1>{pass ? 'Test passed' : 'Not passed yet'}</h1>
      <p>{steps.length - wrong.length} of {steps.length} right in {unit.title}, and {xp} XP earned. {!pass && `You need ${Math.ceil(steps.length * P.TEST_PASS)} to pass.`}</p>
      <ul className="score">
        {rows.map(({ l, of, right, missed }) => (
          <li key={l.id}><div><b>{l.title}</b><span>{right} of {of} right</span></div>
            {right === of && <Icon name="check" />}
            {missed.map(({ id, mine }) => {
              const ex = findPractice(id)!;
              return <button key={id} className="miss" onClick={() => help({ kind: 'why', ex, id, mine })}><span>{ex.t === 'output' ? `What will this print? ${ex.code.split('\n')[0]} …` : ex.ask.replaceAll('`', '')}</span><b>See why</b></button>;
            })}</li>
        ))}
      </ul>
      {weak && <p>The questions you missed come back in your daily review.</p>}
      <button className="btn go" id="next" autoFocus onClick={goHome}>Continue</button>
      {wrong.length > 0 && <button className="link" onClick={() => go('review')}>Review mistakes now</button>}
    </main>
  );
}

function Finished({ xp, share, mode }: { xp: number; share: number; mode: Play }) {
  const lesson = mode.kind === 'lesson' ? mode.id : null;
  const unit = lesson ? stops.find(s => s.lesson.id === lesson)!.unit : null;
  const { p } = useStore();
  const today = p.days[P.dayKey(new Date())] ?? 0;
  const days = P.streak(p);
  const last = P.currentIndex(p) === -1;
  return (
    <main className="screen center done">
      <Goat mood="cheer" size={170} />
      <h1>{mode.kind === 'weak' ? 'Nice work' : mode.kind === 'daily' ? 'Daily review done' : !lesson ? 'Review finished' : last ? 'You reached the summit' : 'Lesson complete'}</h1>
      <dl className="tally">
        <div><dt>XP earned</dt><dd>{xp}</dd></div>
        <div><dt>Right first time</dt><dd>{Math.round(share * 100)}%</dd></div>
        <div><dt>Day streak</dt><dd>{days}</dd></div>
      </dl>
      <p>{today >= p.goal ? `Daily goal reached: ${today} of ${p.goal} XP.` : `${p.goal - today} XP to go for today's goal.`}{!lesson && ' You earned a heart.'}</p>
      {mode.kind === 'weak' && <p>{(p.slips[mode.id] ?? 0) >= P.WEAK ? `“${skillOf(mode.id)!.title}” stays on your list a little longer. Try it again tomorrow.` : `“${skillOf(mode.id)!.title}” is no longer a weak spot.`}</p>}
      <button className="btn go" id="next" autoFocus onClick={goHome}>Continue</button>
      {unit && P.testOpen(p, unit.id) && !p.projects[projectOf(unit.id).id]?.done && <button className="btn" onClick={() => go(`project-${projectOf(unit.id).id}`)}><Icon name="hammer" />Build the project</button>}
      {unit && P.testOpen(p, unit.id) && !P.passed(p, unit.id) && <button className="btn" onClick={() => go(`test-${unit.id}`)}><Icon name="medal" />Take the unit test</button>}
      {lesson && p.missed.length > 0 && <button className="link" onClick={() => go('review')}>Review {p.missed.length} {p.missed.length === 1 ? 'mistake' : 'mistakes'}</button>}
    </main>
  );
}

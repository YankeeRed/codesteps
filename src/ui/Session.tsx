import { useEffect, useRef, useState } from 'react';
import { findPractice, isPractice, stops } from '../content';
import type { Item } from '../content/types';
import * as P from '../lib/progress';
import { play } from '../lib/sound';
import { Exercise, type Result } from './Exercise';
import { Goat } from './Goat';
import { Icon } from './icons';
import { go, goHome, useStore } from './store';
import { CodeBlock, Rich } from './text';

type Step = { id: string; item: Item; again?: boolean };

const lessonSteps = (id: string): Step[] =>
  stops.find(s => s.lesson.id === id)!.lesson.items.map((item, i) => ({ id: `${id}/${i}`, item }));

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
    const total = steps.filter(s => !s.again && s.item.t !== 'learn').length;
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
      // Writing code is for experimenting, so it never costs a heart.
      return usesHearts && step.item.t !== 'code' ? P.loseHeart(r2) : r2;
    });
  };

  // Enter checks or continues, except while typing or on another button.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== 'Enter' || asking || el.closest('textarea, .editor') || (el.tagName === 'BUTTON' && !el.classList.contains('option') && !el.classList.contains('token'))) return;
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
        {usesHearts && <span className="stat heart" aria-label={`${hearts} hearts left`}><Icon name="heart" />{hearts}</span>}
      </header>
      <main className="work" ref={body}>
        <div className="col" key={at}>
          {step.again && <p className="again"><Icon name="repeat" size={18} />Try this one again</p>}
          {isPractice(step.item)
            ? <Exercise ex={step.item} result={result} done={done} />
            : <>
                <h1>{step.item.title}</h1>
                <p className="lead"><Rich>{step.item.body}</Rich></p>
                {step.item.code && <CodeBlock code={step.item.code} />}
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

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { stops, tiers } from '../content';
import { glossary } from '../content/glossary';
import { errorGuide, topics, type Topic } from '../content/guide';
import type { Practice } from '../content/types';
import type { Trace } from '../lib/grade';
import { rightCode } from '../lib/why';
import { whyNot } from '../content/whynot';
import { tracePython } from '../runner';
import { AdviceBox } from './Advice';
import { Reply } from './Console';
import { News } from './News';
import { Goat } from './Goat';
import { Icon } from './icons';
import { HelpContext, useHelp, type HelpView } from './store';
import { CodeBlock, Rich, highlight } from './text';
import { Why } from './Why';

export const topicOf = (exerciseId: string) => topics.find(t => t.id === exerciseId.split('/')[0])!;
const titleOf = (id: string) => stops.find(s => s.lesson.id === id)!.lesson.title;

/** From a nudge to the full explanation. */
function hintsFor(ex: Practice, id: string, topic: Topic): string[] {
  if (ex.t === 'code' && ex.hint) return [ex.hint, `One way to begin: \`${ex.solution.trim().split('\n').find(l => !ex.starter.includes(l.trim()))?.trim() ?? ''}\``];
  switch (ex.t) {
    case 'choice': return [`It is not this one: ${ex.options.at(-1)}. ${whyNot[id][1]}`, ex.why];
    case 'output': {
      const lines = ex.answer.split('\n');
      return ['Go line by line. Write down the value of each variable as it changes.', lines.length > 1 ? `It prints ${lines.length} lines. The first is \`${lines[0]}\`.` : `The answer is ${ex.answer.length} ${ex.answer.length === 1 ? 'character' : 'characters'} long and starts with \`${ex.answer[0]}\`.`, ex.why];
    }
    case 'fill': return ex.blanks.length > 1 ? [`The first blank is \`${ex.blanks[0]}\`.`, ex.why] : [`It is not \`${ex.extra[0].trim()}\`.`, ex.why];
    case 'order': return [`It starts with \`${ex.lines[0]}\`.`, `It ends with \`${ex.lines.at(-1)!.trim()}\`.`, ex.why];
    case 'bug': {
      const n = ex.code.split('\n').length, other = ex.line ? ex.line - 1 : Math.min(1, n - 1);
      return [`Look closely at lines ${Math.min(ex.line, other) + 1} and ${Math.max(ex.line, other) + 1}.`, ex.why];
    }
    case 'code': return topic.hints;
  }
}

export function HelpProvider({ children }: { children: ReactNode }) {
  const [view, open] = useState<HelpView | null>(null);
  return (
    <HelpContext.Provider value={open}>
      {children}
      {view && <Sheet key={JSON.stringify(view)} tall={view.kind === 'steps'} title={view.kind === 'news' ? 'What’s new' : view.kind === 'steps' ? 'Step through the code' : view.kind === 'hints' ? 'Help' : view.kind === 'why' ? (view.mine === undefined ? 'About this question' : 'What went wrong') : titleOf(topicOf(view.id).id)} close={() => open(null)}>
        {view.kind === 'news' ? <News /> : view.kind === 'steps' ? <Steps code={view.code} first={view.inputs} seed={view.seed} hint={view.ex && view.id ? () => open({ kind: 'hints', ex: view.ex!, id: view.id! }) : undefined} close={() => open(null)} /> : view.kind === 'hints' ? <Hints ex={view.ex} id={view.id} /> : view.kind === 'why' ? <><Why ex={view.ex} id={view.id} mine={view.mine} /><WholeLesson id={view.id} /></> : <TopicView topic={topicOf(view.id)} />}
      </Sheet>}
    </HelpContext.Provider>
  );
}

function Sheet({ title, tall, close, children }: { title: string; tall: boolean; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef(close);
  shut.current = close;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    // Capture, so Back and Escape close the sheet before the lesson underneath hears them.
    const back = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); shut.current(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') back(e); };
    const leave = () => shut.current();
    window.addEventListener('app-back', back, true);
    window.addEventListener('keydown', key, true);
    window.addEventListener('hashchange', leave);
    return () => {
      window.removeEventListener('app-back', back, true);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('hashchange', leave);
      before?.focus();
    };
  }, []);
  return (
    <div className="veil low" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className={`sheet ${tall ? 'tall' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        <header><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><Icon name="close" /></button></header>
        <div className="inside">{children}</div>
      </div>
    </div>
  );
}

/** How many hints have been shown per exercise, so reopening help keeps them. */
const seen = new Map<string, number>();

function Hints({ ex, id }: { ex: Practice; id: string }) {
  const topic = topicOf(id), hints = hintsFor(ex, id, topic);
  const help = useHelp(), code = ex.t === 'output' || ex.t === 'choice' ? rightCode(ex) : undefined;
  const [n, setN] = useState(seen.get(id) ?? (ex.t === 'code' ? (ex.hint ? 1 : 2) : 1)); // a coding task already shows its first hint
  useEffect(() => { seen.set(id, n); }, [id, n]);
  return (
    <>
      <ol className="hints">{hints.slice(0, n).map((h, i) => <li key={i}><Rich>{h}</Rich></li>)}</ol>
      {n < hints.length && <button className="btn" onClick={() => setN(n + 1)}>Show a bigger hint</button>}
      {code && n >= hints.length && <button className="btn" onClick={() => help({ kind: 'steps', code })}>Step through the code with me</button>}
      <WholeLesson id={id} />
    </>
  );
}

const WholeLesson = ({ id }: { id: string }) => <Fold title={`Read about the lesson: ${titleOf(topicOf(id).id)}`}><TopicView topic={topicOf(id)} /></Fold>;

export function TopicView({ topic }: { topic: Topic }) {
  return (
    <div className="topic">
      {topic.text.map((t, i) => <p key={i}><Rich>{t}</Rich></p>)}
      <h3>Examples</h3>
      {topic.examples.map((e, i) => <div key={i} className="example"><p><Rich>{e.note}</Rich></p><CodeBlock code={e.code} steps /></div>)}
      <h3>Common mistakes</h3>
      {topic.slips.map((s, i) => (
        <div key={i} className="slip">
          <p><Rich>{s.why}</Rich></p>
          <b className="no">Goes wrong</b><CodeBlock code={s.wrong} />
          <b className="ok">Works</b><CodeBlock code={s.right} />
        </div>
      ))}
    </div>
  );
}

export function Steps({ code, close, hint, first = [], seed = 1 }: { first?: string[]; seed?: number; code: string; close: () => void; hint?: () => void }) {
  const [trace, setTrace] = useState<Trace | null>(null);
  const [at, setAt] = useState(0);
  const [inputs, setInputs] = useState(first);
  const now = useRef<HTMLLIElement>(null);
  useEffect(() => {
    let live = true;
    void tracePython(code, { inputs, seed }).then(t => { if (live) setTrace(t); });
    return () => { live = false; };
  }, [code, inputs, seed]);
  useEffect(() => { now.current?.scrollIntoView({ block: 'nearest' }); }, [at, trace]);

  if (!trace) return <p role="status">Running the code… The first run takes a few seconds.</p>;
  const { steps } = trace;
  // While the program waits for an answer, its last step is the question.
  if (trace.ask !== null) steps.splice(steps.findLastIndex(s => s.line !== null) + 1);
  const step = steps[at], prev = steps[at - 1], last = at >= steps.length - 1;
  const line = step?.line ?? (last ? trace.line : null);
  const before = new Map(prev?.vars), sameCall = prev?.calls.join() === step?.calls.join();
  const fn = step?.calls.at(-1), named = fn && fn[0] !== '<' ? fn : undefined;
  const heading = !step ? 'Nothing ran' : step.returned !== null ? `${fn}() is done` : step.line === null ? 'Finished' : `Line ${step.line}${named ? `, inside ${named}()` : ''}`;
  const say = !step ? ''
    : step.returned !== null ? `It gives back \`${step.returned.replaceAll('`', "'")}\`.`
    : step.line === null ? 'There are no lines left to run. The output shows everything that was printed.'
    : step.say;
  const seenOut = prev?.out.length ?? 0, out = step?.out ?? '';

  return (
    <>
      <div className="steps">
        <ol className="listing">{code.trimEnd().split('\n').map((l, i) => (
          <li key={i} ref={line === i + 1 ? now : undefined} className={line === i + 1 ? (step?.line === null ? 'bad' : 'now') : ''}><i>{i + 1}</i><code>{highlight(l)}</code></li>
        ))}</ol>
        {last && trace.kind ? <AdviceBox run={trace} code={code} /> : <aside className="aid" role="status"><Goat size={48} mood={last && trace.ask === null ? 'cheer' : 'happy'} /><div><b>{heading}</b><p><Rich>{say}</Rich></p></div></aside>}
        {last && trace.ask !== null && <Reply key={inputs.length} ask={trace.ask} busy={false} send={t => setInputs([...inputs, t])} />}
        {hint && <button className="btn" onClick={hint}>Give me a hint for this task</button>}
        {(out || !trace.kind || !last) && <div className="terminal"><b>Output so far</b><pre tabIndex={0}>{out ? <>{out.slice(0, seenOut)}<mark>{out.slice(seenOut)}</mark></> : '(nothing printed yet)'}</pre></div>}
        {steps.some(s => s.vars.length) && (
          <>
            <h3>Variables{named ? ` in ${named}()` : ''}</h3>
            {step.vars.length ? (
              <dl className="vars">{step.vars.map(([k, v]) => <div key={k} className={at > 0 && sameCall && before.get(k) !== v ? 'new' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            ) : <p className="aim">None yet</p>}
          </>
        )}
        {!!step && step.calls.length > 1 && <p className="aim">Waiting calls: <code>{step.calls.map(c => `${c}()`).join(' → ')}</code></p>}
        {trace.cut && last && <p className="aim">The program goes on, but only the start is shown.</p>}
      </div>
      <footer className="pace">
        <label htmlFor="step">Step {steps.length ? at + 1 : 0} of {steps.length}
          <input id="step" hidden={steps.length < 2} type="range" min={0} max={Math.max(0, steps.length - 1)} value={at} onChange={e => setAt(Number(e.target.value))} /></label>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn go" disabled={last && trace.ask !== null} onClick={() => (last ? close() : setAt(at + 1))}>{last ? 'Done' : 'Next step'}</button>
      </footer>
    </>
  );
}

export function Guide() {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (s: string) => words.every(w => s.toLowerCase().includes(w));
    return {
      topics: topics.filter(t => hit([titleOf(t.id), ...t.text, ...t.examples.flatMap(e => [e.note, e.code]), ...t.slips.flatMap(s => [s.why, s.right])].join(' '))),
      words: glossary.filter(g => hit(`${g.word} ${g.means}`)),
      errors: errorGuide.filter(e => hit(`${e.name} error ${e.means} ${e.check}`)),
    };
  }, [q]);
  return (
    <main className="page guidebook">
      <h1>Guide</h1>
      <label className="search" htmlFor="search">Search the guide
        <input id="search" type="search" value={q} placeholder="range, NameError, copy a list" onChange={e => setQ(e.target.value)} autoCapitalize="off" autoCorrect="off" />
      </label>
      {tiers.map((tier, i) => {
        const some = list.topics.filter(t => stops.find(s => s.lesson.id === t.id)!.unit.tier === i);
        return some.length > 0 && (
          <section key={tier}><h2>{tier}</h2>
            {some.map(t => <Fold key={t.id} title={titleOf(t.id)}><TopicView topic={t} /></Fold>)}
          </section>
        );
      })}
      {list.errors.length > 0 && (
        <section><h2>Error messages</h2>
          {list.errors.map(e => (
            <Fold key={e.name} title={e.name}><div className="topic"><p><Rich>{e.means}</Rich></p><p><b>What to check:</b> <Rich>{e.check}</Rich></p><p>This code causes it:</p><CodeBlock code={e.code} /></div></Fold>
          ))}
        </section>
      )}
      {list.words.length > 0 && (
        <section><h2>Words explained</h2>
          {list.words.map(g => <Fold key={g.word} title={g.word}><div className="topic"><p><Rich>{g.means}</Rich></p>{g.code && <CodeBlock code={g.code} steps />}</div></Fold>)}
        </section>
      )}
      {!list.topics.length && !list.errors.length && !list.words.length && <p>Nothing matches “{q}”. Try a single word, such as list or loop.</p>}
    </main>
  );
}

/** Builds its content only when opened, which keeps the page light. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <details onToggle={e => setOpen(e.currentTarget.open)}><summary>{title}</summary>{open && children}</details>;
}

export function HelpButton({ ex, id }: { ex: Practice; id: string }) {
  const open = useHelp();
  return <button className="icon help" aria-label="Help with this exercise" onClick={() => open({ kind: 'hints', ex, id })}><Icon name="help" size={26} /></button>;
}

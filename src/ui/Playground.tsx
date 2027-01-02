import { Suspense, useEffect, useState } from 'react';
import { challenges } from '../content/challenges';
import { projects, type Project } from '../content/projects';
import { tiers, units } from '../content';
import { addProgram, loadShelf, removeProgram, saveShelf, type Shelf } from '../lib/programs';
import * as P from '../lib/progress';
import { warmUp } from '../runner';
import { Console, useProgram } from './Console';
import { Editor } from './Exercise';
import { Icon } from './icons';
import { go, useHelp, useStore } from './store';

export function Playground() {
  const [shelf, setShelf] = useState(loadShelf);
  const { ran, busy, setRan, start, answer } = useProgram();
  const { p } = useStore();
  const help = useHelp();
  const [sure, setSure] = useState(false);
  const [copied, setCopied] = useState('');
  const { name, code } = shelf.list[shelf.at];
  useEffect(() => { warmUp(); }, []);
  useEffect(() => { saveShelf(shelf); }, [shelf]);
  const edit = (change: Partial<{ name: string; code: string }>) => setShelf(s => ({ ...s, list: s.list.map((x, i) => (i === s.at ? { ...x, ...change } : x)) }));
  const open = (s: Shelf) => { setShelf(s); setRan(null); setSure(false); setCopied(''); };
  const exec = () => { if (!busy) void start(code); };
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied('Copied'); } catch { setCopied('Copying is not allowed here'); } };
  const solved = challenges.filter(x => p.projects[x.id]?.done).length;
  return (
    <main className="page">
      <h1>Playground</h1>
      <div className="files" role="group" aria-label="Your programs">
        {shelf.list.map((x, i) => <button key={i} aria-pressed={i === shelf.at} disabled={busy} onClick={() => open({ ...shelf, at: i })}>{x.name || 'Unnamed'}</button>)}
        <button disabled={busy} onClick={() => open(addProgram(shelf))}>+ New</button>
      </div>
      <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
        <Editor key={shelf.at + '/' + shelf.list.length} value={code} onChange={c => edit({ code: c })} onRun={exec} label="Playground code" />
      </Suspense>
      <div className="row">
        <button className="btn go" disabled={busy} onClick={exec}><Icon name="play" size={18} />{busy ? 'Running…' : 'Run'}</button>
        <button className="btn" disabled={busy || !code.trim()} onClick={() => help({ kind: 'steps', code, ...(ran?.code === code ? { inputs: ran.inputs, seed: ran.seed } : {}) })}>Step through</button>
      </div>
      {ran && (!busy || ran.inputs.length > 0) && <Console ran={ran} busy={busy} answer={t => void answer(t)} />}
      <details className="manage" key={`manage${shelf.at}`}><summary>Name, copy or delete</summary><div>
        <label htmlFor="name">Name</label><input id="name" value={name} maxLength={30} onChange={e => edit({ name: e.target.value })} />
        <button className="btn" onClick={() => void copy()}>{copied || 'Copy the code'}</button>
        {sure ? <div className="sure"><p>Delete “{name}”? You cannot get it back.</p><button className="btn bad" onClick={() => open(removeProgram(shelf))}>Delete it</button><button className="link" onClick={() => setSure(false)}>Keep it</button></div>
          : <button className="link" disabled={busy} onClick={() => setSure(true)}>Delete this program</button>}
      </div></details>

      <section className="projects">
        <h2>Projects</h2>
        <p>Build a whole program, step by step.</p>
        {projects.map(x => <Tile key={x.id} x={x} />)}
      </section>
      <section className="projects">
        <h2>Challenges</h2>
        <p>Solve a problem from a blank page. No steps, only a goal. {solved} of {challenges.length} solved.</p>
        {tiers.map((t, i) => {
          const some = challenges.filter(x => units.find(u => u.id === x.unit)!.tier === i);
          return <details key={t} open={i === 0 || undefined}><summary>{t}: {some.filter(x => p.projects[x.id]?.done).length} of {some.length}</summary><div>{some.map(x => <Tile key={x.id} x={x} />)}</div></details>;
        })}
      </section>
    </main>
  );
}

function Tile({ x }: { x: Project }) {
  const { p } = useStore();
  const mine = p.projects[x.id], open = P.testOpen(p, x.unit), one = x.parts.length === 1;
  return (
    <button disabled={!open} onClick={() => go(`project-${x.id}`)}><Icon name={!open ? 'lock' : one && mine?.done ? 'check' : one ? 'flag' : 'hammer'} />
      <span><b>{x.title}</b>{open ? x.about : `Finish the unit “${units.find(u => u.id === x.unit)!.title}” first`}</span>
      {open && <b className="state">{!mine ? 'Start' : mine.part === x.parts.length ? 'Open' : one ? 'Go on' : `${mine.part}/${x.parts.length}`}</b>}</button>
  );
}

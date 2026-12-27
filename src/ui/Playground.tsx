import { Suspense, useEffect, useState } from 'react';
import { projects } from '../content/projects';
import { units } from '../content';
import * as P from '../lib/progress';
import { warmUp } from '../runner';
import { Console, useProgram } from './Console';
import { Editor } from './Exercise';
import { Icon } from './icons';
import { go, useHelp, useStore } from './store';

const KEY = 'codesteps-playground';
const DEMO = '# Try anything here. Nothing can break.\nfor steps in range(1, 6):\n    print("^" * steps)\n';
const read = () => { try { return localStorage.getItem(KEY) ?? DEMO; } catch { return DEMO; } };

export function Playground() {
  const [code, setCode] = useState(read);
  const { ran, busy, setRan, start, answer } = useProgram();
  const { p } = useStore();
  const help = useHelp();
  useEffect(() => { warmUp(); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, code); } catch { /* storage unavailable */ } }, [code]);
  const exec = () => { if (!busy) void start(code); };
  return (
    <main className="page">
      <h1>Playground</h1>
      <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
        <Editor value={code} onChange={setCode} onRun={exec} label="Playground code" />
      </Suspense>
      <div className="row">
        <button className="btn go" disabled={busy} onClick={exec}><Icon name="play" size={18} />{busy ? 'Running…' : 'Run'}</button>
        <button className="btn" disabled={busy || !code.trim()} onClick={() => help({ kind: 'steps', code, ...(ran?.code === code ? { inputs: ran.inputs, seed: ran.seed } : {}) })}>Step through</button>
        <button className="link" disabled={busy} onClick={() => { setCode(''); setRan(null); }}>Clear</button>
      </div>
      {ran && (!busy || ran.inputs.length > 0) && <Console ran={ran} busy={busy} answer={t => void answer(t)} />}
      <section className="projects">
        <h2>Projects</h2>
        {projects.map(x => {
          const mine = p.projects[x.id], open = P.testOpen(p, x.unit);
          return (
            <button key={x.id} disabled={!open} onClick={() => go(`project-${x.id}`)}><Icon name={open ? 'hammer' : 'lock'} />
              <span><b>{x.title}</b>{open ? x.about : `Finish the unit “${units.find(u => u.id === x.unit)!.title}” first`}</span>
              {open && <b className="state">{!mine ? 'Start' : mine.part === x.parts.length ? 'Open' : `${mine.part}/${x.parts.length}`}</b>}</button>
          );
        })}
      </section>
    </main>
  );
}

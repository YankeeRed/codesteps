import { Suspense, useEffect, useState } from 'react';
import type { RunResult } from '../lib/grade';
import { runPython, warmUp } from '../runner';
import { Editor, Terminal } from './Exercise';
import { Icon } from './icons';
import { useHelp } from './store';

const KEY = 'codesteps-playground';
const DEMO = '# Try anything here. Nothing can break.\nfor steps in range(1, 6):\n    print("^" * steps)\n';
const read = () => { try { return localStorage.getItem(KEY) ?? DEMO; } catch { return DEMO; } };

export function Playground() {
  const [code, setCode] = useState(read);
  const [run, setRun] = useState<{ result: RunResult; code: string } | null>(null);
  const help = useHelp();
  const [busy, setBusy] = useState(false);
  useEffect(() => { warmUp(); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, code); } catch { /* storage unavailable */ } }, [code]);
  const exec = async () => { if (busy) return; setBusy(true); setRun({ result: await runPython(code), code }); setBusy(false); };
  return (
    <main className="page">
      <h1>Playground</h1>
      <Suspense fallback={<div className="editor loading">Opening the editor…</div>}>
        <Editor value={code} onChange={setCode} onRun={exec} label="Playground code" />
      </Suspense>
      <div className="row">
        <button className="btn go" disabled={busy} onClick={exec}><Icon name="play" size={18} />{busy ? 'Running…' : 'Run'}</button>
        <button className="btn" disabled={busy || !code.trim()} onClick={() => help({ kind: 'steps', code })}>Step through</button>
        <button className="link" disabled={busy} onClick={() => { setCode(''); setRun(null); }}>Clear</button>
      </div>
      {run && !busy && <Terminal run={run.result} code={run.code} />}
    </main>
  );
}

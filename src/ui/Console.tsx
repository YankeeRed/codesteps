import { useEffect, useRef, useState } from 'react';
import type { RunResult } from '../lib/grade';
import { runPython } from '../runner';
import { AdviceBox } from './Advice';

export type Ran = { result: RunResult; code: string; inputs: string[]; seed: number };

/** Runs a program and keeps its answers. Each new answer replays the program with the same random numbers. */
export function useProgram() {
  const [ran, setRan] = useState<Ran | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async (code: string, inputs: string[], seed: number) => {
    setBusy(true);
    const result = await runPython(code, undefined, { inputs, seed });
    setRan({ result, code, inputs, seed });
    setBusy(false);
    return result;
  };
  return {
    ran, busy, setRan, setBusy,
    start: (code: string) => go(code, [], Math.floor(Math.random() * 1e9)),
    answer: (text: string) => ran && go(ran.code, [...ran.inputs, text], ran.seed),
  };
}

/** The line where the learner answers a running program. */
export function Reply({ ask, send, busy }: { ask: string; send: (s: string) => void; busy: boolean }) {
  const [text, setText] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { box.current?.focus(); box.current?.scrollIntoView({ block: 'nearest' }); }, []);
  return (
    <form className="reply" onSubmit={e => { e.preventDefault(); if (!busy) send(text); }}>
      <label htmlFor="reply">Your program is waiting for an answer</label>
      <div><input id="reply" ref={box} value={text} onChange={e => setText(e.target.value)} aria-description={ask} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="send" />
        <button className="btn go" disabled={busy}>Send</button></div>
    </form>
  );
}

/** What a program printed, what went wrong, and a place to answer it. */
export function Console({ ran, busy, answer }: { ran: Ran; busy: boolean; answer: (s: string) => void }) {
  const { result: run, code, inputs } = ran;
  return (
    <>
      {run.kind && <AdviceBox run={run} code={code} />}
      {(run.out || !run.kind) && <div className="terminal" role="status"><b>Output</b><pre tabIndex={0}>{run.out || (run.ask === null ? '(nothing printed)' : '')}</pre></div>}
      {run.ask !== null && <Reply key={inputs.length} ask={run.ask} send={answer} busy={busy} />}
    </>
  );
}

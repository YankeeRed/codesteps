import { useEffect, useState } from 'react';
import type { Practice } from '../content/types';
import { gradeCode, sameOutput, tidy, type RunResult, type Trace } from '../lib/grade';
import { printedBy, rightCode, whatWentWrong } from '../lib/why';
import { runPython, tracePython } from '../runner';
import { Terminal } from './Exercise';
import { Goat } from './Goat';
import { useHelp } from './store';
import { CodeBlock, Rich, highlight } from './text';

const MOST = 14;

/** Everything about one question: what the learner answered, why that is wrong, and how the right answer works. */
export function Why({ ex, id, mine }: { ex: Practice; id: string; mine?: string }) {
  const help = useHelp();
  const right = rightCode(ex);
  // The learner's own version, when it is a program. For a bug hunt, the program with the bug.
  const theirs = ex.t === 'bug' ? ex.code : mine !== undefined && (ex.t === 'fill' || ex.t === 'order' || ex.t === 'code') ? mine : undefined;
  const [run, setRun] = useState<RunResult | null>(null);
  const [trace, setTrace] = useState<Trace | null>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      if (theirs !== undefined) { const r = await runPython(theirs, ex.t === 'code' ? ex.check : undefined); if (live) setRun(r); }
      if (right !== undefined) { const t = await tracePython(right); if (live) setTrace(t); }
    })();
    return () => { live = false; };
  }, [theirs, right, ex]);

  const wrong = mine === undefined ? '' : ex.t === 'code' ? (run && !run.kind && gradeCode(ex, mine, run)) || '' : whatWentWrong(ex, id, mine);
  const source = ex.t === 'output' && mine !== undefined && trace ? printedBy(trace, ex.code, Math.max(0, tidy(ex.answer).split('\n').findIndex((l, i) => l !== tidy(mine).split('\n')[i]?.trimEnd()))) : null;
  const picked = ex.t === 'bug' && mine !== undefined ? trace?.steps.find(s => s.line === Number(mine) + 1 && s.returned === null) : undefined;
  const steps = trace?.steps.filter(s => s.line !== null) ?? [];
  const answer = ex.t === 'choice' ? ex.options[0] : ex.t === 'output' ? ex.answer : null;
  const want = 'out' in ex ? ex.out : undefined;

  return (
    <>
      <p className="ask"><Rich>{ex.t === 'output' ? 'What will this print?' : ex.ask}</Rich></p>
      {(ex.t === 'choice' || ex.t === 'output') && ex.code && <CodeBlock code={ex.code} />}
      {answer !== null && (
        <dl className="pair">
          {mine !== undefined && <div className="no"><dt>Your answer</dt><dd><Said text={mine} code={ex.t === 'output'} /></dd></div>}
          <div className="ok"><dt>Right answer</dt><dd><Said text={answer} code={ex.t === 'output'} /></dd></div>
        </dl>
      )}
      {(wrong || ex.t !== 'code') && <aside className="aid">
        <Goat size={48} />
        <div>
          {wrong && <><b>{ex.t === 'choice' ? 'Why your answer is wrong' : 'What went wrong'}</b><p><Rich>{wrong}</Rich></p></>}
          {picked && <p><Rich>{`What line ${Number(mine) + 1} does: ${picked.say}`}</Rich></p>}
          {source && <p><Rich>{`It comes from line ${source.line} of the code. ${source.say}`}</Rich></p>}
          {ex.t !== 'code' && <>{wrong && <b>Remember</b>}<p><Rich>{ex.why}</Rich></p></>}
        </div>
      </aside>}
      {theirs !== undefined && (
        <section className="part"><h3>{ex.t === 'bug' ? 'The code with the mistake' : 'Your version'}</h3>
          <CodeBlock code={theirs} />
          {run ? <Terminal run={run} code={theirs} /> : <p role="status">Running it…</p>}
          {want !== undefined && run && !sameOutput(run.out, want) && <div className="terminal want"><b>It should print</b><pre tabIndex={0}>{want}</pre></div>}
        </section>
      )}
      {right !== undefined && (
        <section className="part"><h3>{ex.t === 'choice' || ex.t === 'output' ? 'What happens, line by line' : 'The right version, line by line'}</h3>
          {ex.t !== 'choice' && ex.t !== 'output' && <CodeBlock code={right} />}
          {trace ? (
            <>
              <ol className="told">{steps.slice(0, MOST).map((s, i) => (
                <li key={i}><b>Line {s.line}</b><code>{highlight(right.split('\n')[s.line! - 1].trim())}</code><p><Rich>{s.returned !== null ? `The function gives back \`${s.returned.replaceAll('`', "'")}\`.` : s.say}</Rich></p></li>
              ))}</ol>
              {steps.length > MOST && <p>It goes on like this for {steps.length - MOST} more steps.</p>}
            </>
          ) : <p role="status">Running the code…</p>}
          <button className="btn" onClick={() => help({ kind: 'steps', code: right })}>Step through it</button>
        </section>
      )}
    </>
  );
}

const Said = ({ text, code }: { text: string; code: boolean }) => (code ? <pre>{text}</pre> : <Rich>{text}</Rich>);

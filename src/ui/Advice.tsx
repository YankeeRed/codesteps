import { generalHint, type Advice, type RunResult } from '../lib/grade';
import { Goat } from './Goat';
import { CodeBlock, Rich } from './text';

type Broken = Pick<RunResult, 'kind' | 'error' | 'line' | 'advice'>;

/** Bit explains what went wrong, and shows the corrected line when there is one. */
export function AdviceBox({ run, code }: { run: Broken; code: string }) {
  const { kind, error, advice } = run;
  // These come from the app rather than from Python, and already say what to do.
  if (kind === 'Timeout' || kind === 'Output' || kind === 'Startup' || kind === 'Crash') {
    return <aside className="aid" role="status"><Goat size={48} mood="sad" /><div><b>Stopped</b><p>{error}</p></div></aside>;
  }
  const line = advice?.line ?? run.line;
  const early = kind === 'SyntaxError' || kind === 'IndentationError' || kind === 'TabError';
  const a = advice as Advice | null;
  return (
    <aside className="aid" role="status">
      <Goat size={48} mood="sad" />
      <div>
        <b>{line ? `Let’s fix line ${line}` : 'Let’s fix this'}</b>
        <p><Rich>{a?.say ?? generalHint(kind)}</Rich></p>
        {a?.fix && line && (
          <><p className="label">You wrote</p><CodeBlock code={code.split('\n')[line - 1].trim()} />
            <p className="label">Try this</p><CodeBlock code={a.fix} />
            {/^\s/.test(a.fix) && <p className="free">The spaces at the start matter.</p>}</>
        )}
        {early && <p className="free">Python reads the whole program before it starts, so nothing has run yet.</p>}
        <details className="raw"><summary>Python’s own message</summary><p>{kind}: {error}</p></details>
      </div>
    </aside>
  );
}

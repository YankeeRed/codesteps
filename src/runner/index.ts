import type { RunResult, Trace } from '../lib/grade';

const TIME_LIMIT = 6000;
type Engine = { worker: Worker; ready: Promise<void> };
let engine: Engine | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** Start Python early, so the first Run is quick. Safe to call repeatedly. */
export function warmUp(): Engine {
  if (engine) return engine;
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const ready = new Promise<void>((resolve, reject) => {
    worker.onmessage = e => (e.data.ready ? resolve() : reject(new Error(e.data.crash)));
    worker.onerror = e => reject(new Error(e.message || 'Python could not start.'));
  });
  ready.catch(() => stop());
  worker.postMessage({ base: new URL('pyodide/', document.baseURI).href });
  return (engine = { worker, ready });
}

export function stop() {
  engine?.worker.terminate();
  engine = null;
}

type Problem = { kind: string; error: string; line: null };
const problem = (kind: string, error: string): Problem => ({ kind, error, line: null });

async function once<T>(message: { code: string; check?: string; opts: string; trace?: boolean }): Promise<T | Problem> {
  const { worker, ready } = warmUp();
  try {
    await ready;
  } catch (e) {
    return problem('Startup', `Python could not start. ${(e as Error).message}`);
  }
  return new Promise(resolve => {
    const timer = setTimeout(() => {
      stop();
      warmUp();
      resolve(problem('Timeout', 'Stopped after 6 seconds. Is there a loop that never ends?'));
    }, TIME_LIMIT);
    worker.onmessage = e => {
      clearTimeout(timer);
      if (e.data.crash) stop();
      resolve(e.data.crash ? problem('Crash', 'Python crashed and was restarted. Try again.') : e.data.result);
    };
    worker.postMessage({ id: 1, ...message });
  });
}

function enqueue<T>(message: Parameters<typeof once>[0]): Promise<T | Problem> {
  const next = queue.then(() => once<T>(message));
  queue = next;
  return next;
}

/** `inputs` answers the program's questions in order. The same `seed` makes random numbers repeat. `setup` runs first. */
export type RunOptions = { inputs?: string[]; seed?: number; setup?: string };

export const runPython = async (code: string, check?: string, opts: RunOptions = {}): Promise<RunResult> => {
  const r = { out: '', failed: null, advice: null, ask: null, ...(await enqueue<RunResult>({ code, check, opts: JSON.stringify(opts) })) };
  return { ...r, plain: 'plain' in r ? r.plain as string : r.out };
};

/** Records the state before every line, for stepping through. */
export const tracePython = async (code: string, opts: RunOptions = {}): Promise<Trace> =>
  ({ steps: [], cut: false, advice: null, ask: null, ...(await enqueue<Trace>({ code, opts: JSON.stringify(opts), trace: true })) });

import type { RunResult } from '../lib/grade';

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

const problem = (kind: string, error: string): RunResult => ({ out: '', error, kind, line: null, failed: null });

async function once(code: string, check?: string): Promise<RunResult> {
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
    worker.postMessage({ id: 1, code, check });
  });
}

export function runPython(code: string, check?: string): Promise<RunResult> {
  const next = queue.then(() => once(code, check));
  queue = next;
  return next;
}

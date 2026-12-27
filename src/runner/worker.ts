import advice from './advice.py?raw';
import harness from './harness.py?raw';

let run: (code: string, check: string | null, opts: string) => string;
let trace: (code: string, opts: string) => string;

async function boot(base: string) {
  const { loadPyodide } = await import(/* @vite-ignore */ base + 'pyodide.mjs');
  const py = await loadPyodide({ indexURL: base });
  py.runPython(harness);
  py.runPython(advice);
  run = py.globals.get('run_user_code');
  trace = py.globals.get('trace_user_code');
}

self.onmessage = async (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.base) {
      await boot(m.base);
      postMessage({ ready: true });
    } else {
      postMessage({ id: m.id, result: JSON.parse(m.trace ? trace(m.code, m.opts) : run(m.code, m.check ?? null, m.opts)) });
    }
  } catch (err) {
    postMessage({ id: m.id, crash: String(err) });
  }
};

// Copies the Python runtime out of node_modules so the app can ship it and run offline.
import { cpSync, mkdirSync } from 'node:fs';
const from = 'node_modules/pyodide/', to = 'public/pyodide/';
mkdirSync(to, { recursive: true });
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  cpSync(from + f, to + f);
}

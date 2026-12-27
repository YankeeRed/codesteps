import { Fragment, type ReactNode } from 'react';

/** Renders `code` spans. */
export const Rich = ({ children }: { children: string }) => (
  <>{children.split('`').map((s, i) => (i % 2 ? <code key={i}>{s}</code> : <Fragment key={i}>{s}</Fragment>))}</>
);

const TOKEN = /(#.*)|([fr]?"(?:[^"\\\n]|\\.)*"?|[fr]?'(?:[^'\\\n]|\\.)*'?)|\b(def|class|return|if|elif|else|for|while|in|and|or|not|import|from|as|try|except|raise|pass|break|continue|lambda|yield|True|False|None)\b|\b(\d+(?:\.\d+)?)\b|\b([a-zA-Z_]\w*)(?=\()/g;
const KIND = ['', 'com', 'str', 'kw', 'num', 'fn'];

export function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > at) out.push(line.slice(at, m.index));
    out.push(<span key={m.index} className={KIND[m.findIndex((g, i) => i > 0 && g !== undefined)]}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  out.push(line.slice(at));
  return out;
}

export const CodeBlock = ({ code }: { code: string }) => (
  <pre className="code" tabIndex={0}><code>{code.split('\n').map((l, i) => <Fragment key={i}>{highlight(l)}{'\n'}</Fragment>)}</code></pre>
);

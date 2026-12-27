import { useEffect, useRef } from 'react';
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentLess, indentMore, insertTab, undo } from '@codemirror/commands';
import { HighlightStyle, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { tags as t } from '@lezer/highlight';

const colors = syntaxHighlighting(HighlightStyle.define([
  { tag: [t.keyword, t.bool, t.null, t.operatorKeyword], color: '#ff9d6b' },
  { tag: [t.string, t.special(t.string)], color: '#b9e27a' },
  { tag: t.number, color: '#8fd3ff' },
  { tag: t.comment, color: '#8fb0ad' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.definition(t.className)], color: '#ffd978' },
]));

const KEYS = [':', '(', ')', '"', '=', '[', ']', '{', '}', '_', '*', '%'];

type Props = { value: string; onChange: (s: string) => void; onRun: () => void; label: string };

export default function Editor({ value, onChange, onRun, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        selection: { anchor: value.length },
        extensions: [
          lineNumbers(), history(), drawSelection(), indentOnInput(), bracketMatching(), highlightActiveLine(), python(), colors,
          indentUnit.of('    '), EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (cb.current.onRun(), true) }])),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.updateListener.of(u => u.docChanged && cb.current.onChange(u.state.doc.toString())),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Changes made from outside, such as "Show me the answer".
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  const act = (f: (v: EditorView) => void) => () => { const v = view.current!; f(v); v.focus(); };
  // Keeps the phone keyboard open while tapping helper keys.
  const hold = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault();

  return (
    <div className="editor">
      <div ref={host} />
      <div className="keys" role="toolbar" aria-label="Code symbols" onMouseDown={hold}>
        <button onClick={act(v => { if (v.state.selection.main.empty) v.dispatch(v.state.replaceSelection('    ')); else indentMore(v) || insertTab(v); })}>indent</button>
        <button onClick={act(v => indentLess(v))}>outdent</button>
        {KEYS.map(k => <button key={k} onClick={act(v => v.dispatch(v.state.replaceSelection(k)))}>{k}</button>)}
        <button onClick={act(v => undo(v))}>undo</button>
      </div>
    </div>
  );
}

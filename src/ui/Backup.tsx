import { useState } from 'react';
import { makeBackup, readBackup } from '../lib/backup';
import { loadShelf, saveShelf } from '../lib/programs';
import { useStore } from './store';

/** Copies everything as text, and brings it back. */
export function Backup() {
  const { p, set } = useStore();
  const [mode, setMode] = useState<'idle' | 'restore'>('idle');
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [shown, setShown] = useState('');
  const found = text.trim() ? readBackup(text) : null;
  const copy = async () => {
    const b = makeBackup(p, loadShelf());
    try { await navigator.clipboard.writeText(b); setShown(''); setNote('Copied. Paste it into a note or an email to yourself, and keep all of it.'); }
    catch { setShown(b); setNote('Copying is not allowed here. Select all of this text and copy it.'); }
  };
  const restore = () => {
    saveShelf(found!.shelf);
    set(() => found!.progress);
    setMode('idle'); setText(''); setShown(''); setNote('Your backup is restored.');
  };
  return (
    <section>
      <h2>Backup</h2>
      <p>Your progress and programs are only on this phone. Keep a copy in case you lose it or get a new one.</p>
      <button className="btn" onClick={() => void copy()}>Copy a backup</button>
      {mode === 'idle' ? <button className="link" onClick={() => { setMode('restore'); setNote(''); }}>Restore a backup</button> : (
        <div className="sure">
          <label htmlFor="backup">Paste your backup here</label>
          <textarea id="backup" rows={4} value={text} onChange={e => setText(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          {text.trim() && <p role="status">{found ? `Found ${found.progress.xp} XP, ${Object.keys(found.progress.done).length} finished lessons and ${found.shelf.list.length} ${found.shelf.list.length === 1 ? 'program' : 'programs'}. This replaces what is on this phone now.` : 'This is not a complete backup. It starts with CODESTEPS1 and has to be copied to the very end.'}</p>}
          <button className="btn go" disabled={!found} onClick={restore}>Restore</button>
          <button className="link" onClick={() => { setMode('idle'); setText(''); }}>Cancel</button>
        </div>
      )}
      {note && <p role="status">{note}</p>}
      {shown && <textarea aria-label="Backup" readOnly rows={4} value={shown} onFocus={e => e.target.select()} />}
    </section>
  );
}

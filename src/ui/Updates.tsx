import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { checkForUpdate, installUpdate, isAndroid, type Update } from '../lib/update';

type Ctx = { found: Update | null; busy: boolean; note: string; check: (loud: boolean) => void };
const UpdateContext = createContext<Ctx>(null!);
export const useUpdate = () => useContext(UpdateContext);

export function UpdateProvider({ quiet, children }: { quiet: boolean; children: ReactNode }) {
  const [found, setFound] = useState<Update | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [share, setShare] = useState<number | null>(null);
  const [problem, setProblem] = useState('');

  const check = useCallback(async (loud: boolean) => {
    if (!isAndroid) return;
    setBusy(true);
    setNote(loud ? 'Checking…' : '');
    try {
      const u = await checkForUpdate();
      setFound(u);
      setOpen(!!u);
      setNote(u ? '' : loud ? 'You have the latest version.' : '');
    } catch (e) {
      if (loud) setNote((e as Error).message);
    }
    setBusy(false);
  }, []);

  useEffect(() => { void check(false); }, [check]);

  const install = async () => {
    setProblem('');
    setShare(0);
    try {
      const r = await installUpdate(found!, setShare);
      if (r.needsPermission) setProblem('Allow CodeSteps to install apps, come back here and tap Update again.');
    } catch (e) {
      setProblem((e as Error).message);
    }
    setShare(null);
  };

  return (
    <UpdateContext.Provider value={{ found, busy, note, check }}>
      {children}
      {found && open && !quiet && (
        <div className="veil"><div className="dialog" role="dialog" aria-label="Update available">
          <h2>Version {found.version} is ready</h2>
          {found.notes && <p className="notes">{found.notes}</p>}
          <p>{(found.size / 1e6).toFixed(0)} MB. Your progress is kept.</p>
          {problem && <p className="tip" role="status">{problem}</p>}
          {share === null
            ? <><button className="btn go" onClick={install}>Update</button><button className="link" onClick={() => setOpen(false)}>Later</button></>
            : <><div className="progress"><i style={{ width: `${share * 100}%` }} /></div><p role="status">Downloading, {Math.round(share * 100)}%</p></>}
        </div></div>
      )}
    </UpdateContext.Provider>
  );
}

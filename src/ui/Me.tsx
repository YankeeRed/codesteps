import { useEffect, useState } from 'react';
import { stops, tiers, units } from '../content';
import * as P from '../lib/progress';
import { play, setSound } from '../lib/sound';
import { appVersion, isAndroid } from '../lib/update';
import { Goat } from './Goat';
import { Icon } from './icons';
import { go, useStore } from './store';
import { useUpdate } from './Updates';

export function Me() {
  const { p, set } = useStore();
  const now = new Date();
  const lv = P.level(p.xp);
  const week = Array.from({ length: 7 }, (_, i) => P.daysAgo(now, 6 - i));
  const top = Math.max(p.goal, ...week.map(d => p.days[P.dayKey(d)] ?? 0));
  const finished = stops.filter(s => s.lesson.id in p.done).length;
  const tests = units.filter(u => P.passed(p, u.id)).length;
  const [sure, setSure] = useState(false);
  const [version, setVersion] = useState('');
  const up = useUpdate();
  useEffect(() => { void appVersion().then(setVersion); }, []);

  return (
    <main className="page me">
      <header className="hello">
        <Goat size={110} mood={p.days[P.dayKey(now)] ? 'cheer' : 'happy'} />
        <div>
          <h1>Level {lv.n}</h1>
          <div className="progress"><i style={{ width: `${(lv.into / lv.size) * 100}%` }} /></div>
          <p>{lv.size - lv.into} XP to level {lv.n + 1}</p>
          <p>{finished} of {stops.length} lessons finished</p>
        </div>
      </header>

      <section>
        <h2>This week</h2>
        <div className="week">
          {week.map(d => {
            const xp = p.days[P.dayKey(d)] ?? 0;
            return <div key={+d}><b>{xp || ''}</b><i className={xp >= p.goal ? 'hit' : ''} style={{ height: `${(xp / top) * 90}px` }} /><span>{d.toLocaleDateString('en', { weekday: 'short' })}</span></div>;
          })}
        </div>
      </section>

      <section>
        <h2>The climb</h2>
        {tiers.map((t, ti) => {
          const all = stops.filter(s => s.unit.tier === ti), n = all.filter(s => s.lesson.id in p.done).length;
          return <div className="tier" key={t}><span>{t}</span><div className="progress"><i style={{ width: `${(n / all.length) * 100}%` }} /></div><span>{n} of {all.length}</span></div>;
        })}
        <div className="tier"><span>Unit tests</span><div className="progress"><i style={{ width: `${(tests / units.length) * 100}%` }} /></div><span>{tests} of {units.length}</span></div>
      </section>

      <section>
        <h2>Practice</h2>
        <p>{P.dailyReady(p, now) ? 'Your daily review is ready. It brings back older questions, starting with the ones you got wrong.'
          : p.daily === P.dayKey(now) ? 'Daily review done. The next one comes tomorrow.' : finished ? 'You are up to date. The next daily review comes when questions are due again.' : 'Finish your first lesson to unlock the daily review.'}</p>
        {P.dailyReady(p, now) && <button className="btn go" onClick={() => go('daily')}>Start the daily review</button>}
        <button className="btn" onClick={() => go('review')}><Icon name="repeat" size={18} />{p.missed.length ? `Review ${p.missed.length} ${p.missed.length === 1 ? 'mistake' : 'mistakes'}` : 'Practise past lessons'}</button>
      </section>

      <section>
        <h2>Daily goal</h2>
        <div className="seg">{P.GOALS.map(g => <button key={g} aria-pressed={p.goal === g} onClick={() => set(q => ({ ...q, goal: g }))}>{g} XP</button>)}</div>
      </section>

      <section>
        <h2 id="sound">Sounds</h2>
        <div className="seg two" role="group" aria-labelledby="sound">{[true, false].map(v => (
          <button key={String(v)} aria-pressed={p.sound === v} onClick={() => { set(q => ({ ...q, sound: v })); setSound(v); void play('right'); }}>{v ? 'On' : 'Off'}</button>
        ))}</div>
      </section>

      <section>
        <h2>App</h2>
        <p>Version {version}</p>
        {isAndroid && <><button className="btn" disabled={up.busy} onClick={() => up.check(true)}>Check for updates</button>{up.note && <p role="status">{up.note}</p>}</>}
        {sure
          ? <div className="sure"><p>This erases your XP, streak and finished lessons on this phone.</p><button className="btn bad" onClick={() => { set(() => P.fresh()); go('trail'); }}>Erase everything</button><button className="link" onClick={() => setSure(false)}>Cancel</button></div>
          : <button className="link" onClick={() => setSure(true)}>Reset progress</button>}
      </section>
    </main>
  );
}

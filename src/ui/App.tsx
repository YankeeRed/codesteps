import { App as Native } from '@capacitor/app';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { stops, units } from '../content';
import * as P from '../lib/progress';
import { play, setSound } from '../lib/sound';
import { isAndroid } from '../lib/update';
import { Goat } from './Goat';
import { Guide, HelpProvider } from './Help';
import { Icon, type IconName } from './icons';
import { Me } from './Me';
import { Playground } from './Playground';
import { challenges } from '../content/challenges';
import { projects } from '../content/projects';
import { skills } from '../content/skills';
import { planReminders } from '../lib/remind';
import { NewsOnce, latest } from './News';
import { Project } from './Project';
import { Session, type Play } from './Session';
import { StoreContext, go } from './store';
import { Trail } from './Trail';
import { UpdateProvider } from './Updates';

const useHash = () => {
  const [h, set] = useState(location.hash.slice(1));
  useEffect(() => {
    const f = () => set(location.hash.slice(1));
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return h;
};

const TABS: [string, string, IconName][] = [['trail', 'Trail', 'trail'], ['guide', 'Guide', 'book'], ['playground', 'Playground', 'code'], ['me', 'Me', 'person']];

export function App() {
  const [p, setP] = useState(P.load);
  const set = useCallback((f: (p: P.Progress) => P.Progress) => setP(f), []);
  const store = useMemo(() => ({ p, set }), [p, set]);
  const hash = useHash();
  const [, tick] = useState(0);
  useEffect(() => { P.save(p); }, [p]);
  useEffect(() => { setSound(p.sound); }, [p.sound]);
  const practised = P.dayKey(new Date()) in p.days;
  useEffect(() => { planReminders(p.remind, P.load().days); }, [p.remind, practised]);
  useEffect(() => {
    const tap = (e: MouseEvent) => { if ((e.target as Element).closest('.option, .token, .blank, .line, .node, .start, .tabs button')) void play('tap'); };
    document.addEventListener('click', tap);
    return () => document.removeEventListener('click', tap);
  }, []);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 30000); return () => clearInterval(t); }, []);

  useEffect(() => {
    if (!isAndroid) return;
    const h = Native.addListener('backButton', () => {
      // A lesson in progress can cancel this to ask first.
      if (!document.dispatchEvent(new Event('app-back', { cancelable: true, bubbles: true }))) return;
      const at = location.hash.slice(1);
      if (at && at !== 'trail') location.replace('#trail');
      else void Native.minimizeApp();
    });
    return () => { void h.then(x => x.remove()); };
  }, []);

  const lesson = hash.startsWith('lesson-') ? hash.slice(7) : null;
  const index = stops.findIndex(s => s.lesson.id === lesson);
  const unit = units.find(u => `test-${u.id}` === hash);
  const playing: Play | null = !p.started ? null
    : lesson && index >= 0 && P.isOpen(p, index) ? { kind: 'lesson', id: lesson }
    : unit && P.testOpen(p, unit.id) ? { kind: 'test', id: unit.id }
    : skills.some(s => `weak-${s.id}` === hash) ? { kind: 'weak', id: hash.slice(5) }
    : hash === 'review' || hash === 'daily' ? { kind: hash } : null;
  const project = p.started ? [...projects, ...challenges].find(x => `project-${x.id}` === hash && P.testOpen(p, x.unit)) : undefined;
  const weak = P.weakSpots(p)[0];
  const dare = challenges.find(x => P.testOpen(p, x.unit) && !p.projects[x.id]?.done);
  const tab = hash === 'me' || hash === 'playground' || hash === 'guide' ? hash : 'trail';
  const today = p.days[P.dayKey(new Date())] ?? 0;

  return (
    <StoreContext.Provider value={store}>
      <HelpProvider>
      <UpdateProvider quiet={!!playing || !!project}>
        {!p.started ? <Welcome onPick={t => setP(q => ({ ...P.startAt(q, t), news: latest }))} />
          : project ? <Project key={hash} plan={project} />
          : playing ? <Session key={hash} play={playing} />
          : (
            <div className="shell">
              <NewsOnce />
              <header className="top">
                <span className="stat flame" aria-label={`${P.streak(p)} day streak`}><Icon name="flame" />{P.streak(p)}</span>
                <span className="stat bolt" aria-label={`${today} of ${p.goal} XP today`}><Icon name="bolt" />{today}/{p.goal}</span>
                <span className="stat heart" aria-label={`${P.heartsNow(p)} hearts`}><Icon name="heart" />{P.heartsNow(p)}</span>
              </header>
              {tab === 'me' ? <Me /> : tab === 'guide' ? <Guide /> : tab === 'playground' ? <Playground /> : <Trail />}
              {tab === 'trail' && !P.dailyReady(p) && weak && (
                <button className="daily" onClick={() => go(`weak-${weak.id}`)}><Icon name="bolt" /><span><b>{weak.title}</b>You mix this up. Let’s sort it out</span><b>Start</b></button>
              )}
              {tab === 'trail' && !P.dailyReady(p) && !weak && dare && (
                <button className="daily" onClick={() => go(`project-${dare.id}`)}><Icon name="flag" /><span><b>Challenge: {dare.title}</b>{dare.about}</span><b>Try</b></button>
              )}
              {tab === 'trail' && P.dailyReady(p) && (
                <button className="daily" onClick={() => go('daily')}><Icon name="repeat" /><span><b>Daily review</b>Keep what you learned fresh</span><b>Start</b></button>
              )}
              <nav className="tabs" aria-label="Main">
                {TABS.map(([id, label, icon]) => <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}><Icon name={icon} />{label}</button>)}
              </nav>
            </div>
          )}
      </UpdateProvider>
      </HelpProvider>
    </StoreContext.Provider>
  );
}

const STARTS = [['I am new to code', 'Start with your first line'], ['I know the basics', 'Start with loops and functions'], ['I write Python already', 'Start with the advanced trail']];

function Welcome({ onPick }: { onPick: (tier: number) => void }) {
  return (
    <main className="welcome">
      <svg className="peaks" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="308" cy="66" r="30" fill="#ffe08a" />
        <path d="M0 300V170l90-80 60 60 90-120 160 150v120z" fill="#7fb8b4" /><path d="m240 30 52 49-24 8-18-12-20 18-22-22z" fill="#fff" />
        <path d="M0 300v-70q80-70 180-20t220-30v120z" fill="#3f8a62" /><path d="M0 300v-24q120-50 230-14t170-20v58z" fill="#5a9a4c" />
      </svg>
      <div className="guide"><Goat size={190} /></div>
      <div className="intro">
        <h1>Learn to code, one step at a time</h1>
        <p>This is Bit. Bit has climbed this mountain before. Where should you start?</p>
        {STARTS.map(([a, b], i) => <button key={a} className="start" onClick={() => onPick(i)}><b>{a}</b>{b}</button>)}
      </div>
    </main>
  );
}

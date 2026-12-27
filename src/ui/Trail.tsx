import { useLayoutEffect, useMemo, useRef } from 'react';
import { stops, tiers, units } from '../content';
import { projectOf } from '../content/projects';
import * as P from '../lib/progress';
import { Goat } from './Goat';
import { Icon } from './icons';
import { go, useStore } from './store';

const SIGN = 150, STEP = 112, SUMMIT = 330, BASE = 145;

type Point = { x: number; y: number };

/** Everything is measured upward from the bottom: the learner climbs. */
const layout = (() => {
  let y = BASE;
  const signs: number[] = [], nodes: Point[] = [], tierTop: number[] = [], tests: Point[] = [], builds: Point[] = [], path: Point[] = [];
  const add = () => { const n = { x: 180 + 92 * Math.sin(path.length * 1.25 + 0.6), y: y + STEP / 2 }; path.push(n); y += STEP; return n; };
  units.forEach((u, ui) => {
    signs.push(y);
    y += SIGN;
    for (const _ of u.lessons) nodes.push(add());
    builds.push(add());
    tests.push(add());
    if (units[ui + 1]?.tier !== u.tier) { y += 60; tierTop.push(y); }
  });
  return { signs, nodes, tests, builds, path, tierTop, height: y + SUMMIT };
})();

const Ridge = ({ d, fill, at, h }: { d: string; fill: string; at: number; h: number }) => (
  <svg className="ridge" style={{ bottom: at, height: h }} viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d={d} fill={fill} /></svg>
);

const Pine = ({ left, y, s }: { left: string; y: number; s: number }) => (
  <svg className="decor" style={{ left, bottom: y }} width={50 * s} height={80 * s} viewBox="0 0 50 80" aria-hidden="true">
    <path d="M22 64h6v16h-6z" fill="#5a4030" /><path d="M25 0 43 30H36L50 62H0L14 30H7z" fill="#17483f" /><path d="M25 0 43 30H36L50 62H25z" fill="#103830" />
  </svg>
);

const Flower = ({ left, y, c }: { left: string; y: number; c: string }) => (
  <svg className="decor" style={{ left, bottom: y }} width="26" height="34" viewBox="0 0 26 34" aria-hidden="true">
    <path d="M13 12v22M13 26c-5 0-7-3-8-6M13 28c5 0 7-3 8-6" stroke="#2f6b34" strokeWidth="2.500" fill="none" />
    <g fill={c}><circle cx="13" cy="5" r="4.500" /><circle cx="6" cy="10" r="4.500" /><circle cx="20" cy="10" r="4.500" /><circle cx="9" cy="16" r="4.500" /><circle cx="17" cy="16" r="4.500" /></g><circle cx="13" cy="11" r="3.500" fill="#ffd978" />
  </svg>
);

export function Trail() {
  const { p, set } = useStore();
  const here = P.currentIndex(p);
  const spot = useRef<HTMLButtonElement>(null);
  const { signs, nodes, tests, builds, path: way, tierTop, height } = layout;

  useLayoutEffect(() => { spot.current?.scrollIntoView({ block: 'center' }); }, []);

  const path = useMemo(() => {
    const pts = way.map(n => ({ x: n.x, y: height - n.y }));
    pts.unshift({ x: 180, y: height });
    pts.push({ x: 180, y: height - tierTop[2] - 120 });
    return pts.reduce((d, q, i) => {
      if (!i) return `M${q.x} ${q.y}`;
      const o = pts[i - 1], m = (o.y + q.y) / 2;
      return `${d}C${o.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`;
    }, '');
  }, [way, height, tierTop]);

  return (
    <main className="trail" style={{ height }}>
      <div className="band night" style={{ bottom: 0, height }}>
        {Array.from({ length: 70 }, (_, i) => <i key={i} className="star" style={{ left: `${(i * 37.7) % 100}%`, top: `${(i * i * 7.3) % 48}%`, opacity: 0.35 + (i % 5) * 0.15 }} />)}
      </div>
      <Ridge at={tierTop[1]} h={260} fill="#3c4a80" d="M0 100V62L60 30l40 24 70-46 60 50 50-28 60 40 60-34v64z" />
      <Ridge at={tierTop[2] - 40} h={300} fill="#55639c" d="M0 100 110 46l20 8L200 8l66 44 24-8 110 56z" />
      <Ridge at={tierTop[2] - 40} h={300} fill="#f3f7ff" d="M152 40 200 8l50 33-14 8-14-8-12 12-14-11-16 11-12-10z" />
      <div className="band rock" style={{ bottom: tierTop[1], height: tierTop[2] - tierTop[1] - 40 }} />
      <Ridge at={tierTop[1] - 2} h={130} fill="#256157" d="M0 100V60q50-40 110-14t120-6 90 0 80-10v70z" />
      <div className="band forest" style={{ bottom: tierTop[0], height: tierTop[1] - tierTop[0] }} />
      <Ridge at={tierTop[0] - 2} h={110} fill="#5a9a4c" d="M0 100V40q90-50 190 0t210-10v70z" />
      <div className="band meadow" style={{ bottom: 0, height: tierTop[0] }} />
      {Array.from({ length: 27 }, (_, i) => <Pine key={i} left={i % 2 ? `${84 + (i * 5) % 14}%` : `${(i * 3) % 12 - 3}%`} y={tierTop[0] + 90 + i * 72} s={0.8 + (i % 4) * 0.25} />)}
      {Array.from({ length: 31 }, (_, i) => <Flower key={i} left={i % 2 ? `${86 + (i * 7) % 11}%` : `${2 + (i * 5) % 12}%`} y={20 + i * 66} c={['#fff', '#ff9d6b', '#ffe08a'][i % 3]} />)}

      <div className="world" style={{ height }}>
        <svg className="path" width="360" height={height} aria-hidden="true">
          <path d={path} stroke="#0003" strokeWidth="26" fill="none" /><path d={path} stroke="#f0dcb0" strokeWidth="18" fill="none" /><path d={path} stroke="#c9ab72" strokeWidth="3" strokeDasharray="2 14" strokeLinecap="round" fill="none" />
        </svg>
        {units.map((u, ui) => {
          const first = stops.findIndex(s => s.unit === u);
          const open = P.isOpen(p, first);
          const count = u.lessons.filter(l => l.id in p.done).length;
          return (
            <section key={u.id} aria-label={u.title}>
              <div className="sign" style={{ bottom: signs[ui] + 12 }}>
                <small>{tiers[u.tier]}</small>
                <h2>{u.title}</h2>
                <p>{u.goal}</p>
                {open ? <span className="count">{count} of {u.lessons.length} done</span>
                  : <button onClick={() => set(q => ({ ...q, opened: [...q.opened, u.id] }))}>I know this far. Open it</button>}
              </div>
              {u.lessons.map((l, li) => {
                const i = first + li, n = nodes[i], ok = P.isOpen(p, i), did = l.id in p.done, now = i === here, left = n.x < 180;
                return (
                  <div key={l.id}>
                    <button ref={now ? spot : undefined} className={`node ${did ? 'did' : ok ? 'open' : 'shut'} ${now ? 'now' : ''}`} style={{ left: n.x, bottom: n.y }}
                      disabled={!ok} aria-label={`${l.title}${did ? ', finished' : ok ? '' : ', locked'}`} onClick={() => go(`lesson-${l.id}`)}>
                      <Icon name={did ? 'check' : ok ? 'flag' : 'lock'} size={30} />
                    </button>
                    <span className={`tag ${ok ? '' : 'shut'}`} aria-hidden="true" style={{ bottom: n.y, ...(left ? { left: n.x + 46 } : { right: 360 - n.x + 46 }) }}>{l.title}</span>
                    {now && <div className="hero" style={{ left: n.x, bottom: n.y + 24 }}><Goat size={64} /></div>}
                  </div>
                );
              })}
              {(() => {
                const plan = projectOf(u.id), n = builds[ui], ok = P.testOpen(p, u.id), mine = p.projects[plan.id];
                return (
                  <>
                    <button className={`node build ${mine?.done ? 'did' : ok ? 'open' : 'shut'}`} style={{ left: n.x, bottom: n.y }} disabled={!ok}
                      aria-label={`Project: ${plan.title}${mine?.done ? ', finished' : ok ? '' : ', locked'}`} onClick={() => go(`project-${plan.id}`)}><Icon name={ok ? 'hammer' : 'lock'} size={32} /></button>
                    <span className={`tag ${ok ? '' : 'shut'}`} aria-hidden="true" style={{ bottom: n.y, ...(n.x < 180 ? { left: n.x + 46 } : { right: 360 - n.x + 46 }) }}>{ok ? plan.title : 'Project'}</span>
                  </>
                );
              })()}
              {(() => {
                const n = tests[ui], ok = P.testOpen(p, u.id), did = P.passed(p, u.id);
                return (
                  <>
                    <button className={`node test ${did ? 'did' : ok ? 'open' : 'shut'}`} style={{ left: n.x, bottom: n.y }} disabled={!ok}
                      aria-label={`Unit test: ${u.title}${did ? ', passed' : ok ? '' : ', locked'}`} onClick={() => go(`test-${u.id}`)}><Icon name={ok ? 'medal' : 'lock'} size={32} /></button>
                    <span className={`tag ${ok ? '' : 'shut'}`} aria-hidden="true" style={{ bottom: n.y, ...(n.x < 180 ? { left: n.x + 46 } : { right: 360 - n.x + 46 }) }}>Unit test{u.id in p.tests && `: ${Math.round(p.tests[u.id] * 100)}%`}</span>
                  </>
                );
              })()}
            </section>
          );
        })}
        {here === -1 && <div className="hero" ref={spot as never} style={{ left: 180, bottom: tierTop[2] + 110 }}><Goat size={100} mood="cheer" /></div>}
      </div>
    </main>
  );
}

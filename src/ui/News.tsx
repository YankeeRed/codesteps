import { useEffect } from 'react';
import news from '../content/news.json';
import { useHelp, useStore } from './store';

type Item = string[];
export const latest = news[0].id;

const List = ({ title, items, kind }: { title: string; items: Item[]; kind: string }) => (items.length ? (
  <section className={`changes ${kind}`}><h3>{title}</h3><ul>{items.map(([a, b]) => <li key={a}><b>{a}</b><p>{b}</p></li>)}</ul></section>
) : null);

/** What is new, improved and fixed, newest first. */
export function News() {
  return (
    <>
      {news.map((n, i) => {
        const body = <><List title="New" items={n.new} kind="new" /><List title="Improved" items={n.better} kind="better" /><List title="Fixed" items={n.fixed} kind="fixed" /></>;
        return i === 0
          ? <div key={n.id} className="release"><p className="ask">{n.title}</p>{body}</div>
          : <details key={n.id}><summary>{n.version}: {n.title}</summary><div className="release">{body}</div></details>;
      })}
    </>
  );
}

/** Opens the news once after an update. */
export function NewsOnce() {
  const { p, set } = useStore();
  const help = useHelp();
  const due = p.started && p.news !== latest;
  useEffect(() => {
    if (!due) return;
    set(q => ({ ...q, news: latest }));
    help({ kind: 'news' });
  }, [due, set, help]);
  return null;
}

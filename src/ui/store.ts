import { createContext, useContext } from 'react';
import type { Practice } from '../content/types';
import type { Progress } from '../lib/progress';

export type Store = { p: Progress; set: (f: (p: Progress) => Progress) => void };
export const StoreContext = createContext<Store>(null!);
export const useStore = () => useContext(StoreContext);
export const go = (hash: string) => { location.hash = hash; };
/** Leave a full-screen page without stacking up history. */
export const goHome = () => { location.replace('#trail'); };

/** What the help sheet shows. Ids are exercise or lesson ids. */
export type HelpView = { kind: 'news' } | { kind: 'steps'; code: string; inputs?: string[]; seed?: number; ex?: Practice; id?: string } | { kind: 'topic'; id: string } | { kind: 'why'; ex: Practice; id: string; mine?: string } | { kind: 'hints'; ex: Practice; id: string };
export const HelpContext = createContext<(v: HelpView) => void>(null!);
export const useHelp = () => useContext(HelpContext);

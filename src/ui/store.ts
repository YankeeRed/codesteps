import { createContext, useContext } from 'react';
import type { Progress } from '../lib/progress';

export type Store = { p: Progress; set: (f: (p: Progress) => Progress) => void };
export const StoreContext = createContext<Store>(null!);
export const useStore = () => useContext(StoreContext);
export const go = (hash: string) => { location.hash = hash; };
/** Leave a full-screen page without stacking up history. */
export const goHome = () => { location.replace('#trail'); };

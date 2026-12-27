// In-app updates. Releases are published by .github/workflows/android.yml as v<major>.<minor>.<build>.
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

const REPO = 'YankeeRed/codesteps';

export type Update = { version: string; build: number; notes: string; url: string; size: number; sha256: string };

type UpdaterPlugin = {
  info(): Promise<{ build: number; updatable: boolean }>;
  /** Resolves once Android's installer is showing. `needsPermission` means settings were opened instead. */
  install(o: { url: string; sha256: string }): Promise<{ needsPermission: boolean }>;
  addListener(event: 'progress', fn: (e: { bytes: number }) => void): Promise<PluginListenerHandle>;
};
const Updater = registerPlugin<UpdaterPlugin>('Updater');

export const isAndroid = Capacitor.getPlatform() === 'android';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function newer(release: any, build: number): Update | null {
  const m = /^v(\d+\.\d+\.(\d+))$/.exec(release?.tag_name ?? '');
  const apk = release?.assets?.find((a: any) => a.name === 'codesteps.apk');
  const sha = /^sha256:([0-9a-f]{64})$/.exec(apk?.digest ?? '');
  if (!m || !apk || !sha || Number(m[2]) <= build) return null;
  return { version: m[1], build: Number(m[2]), notes: String(release.body ?? ''), url: apk.browser_download_url, size: apk.size, sha256: sha[1] };
}

/** Null means up to date. Throws when the check itself could not be done. */
export async function checkForUpdate(): Promise<Update | null> {
  const { build, updatable } = await Updater.info();
  if (!updatable) throw new Error('This is a test build, so it does not update itself.');
  let res: Response;
  try {
    res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { cache: 'no-store' });
  } catch {
    throw new Error('Could not reach GitHub. Check your connection.');
  }
  if (res.status === 404) throw new Error('No public release was found yet.');
  if (!res.ok) throw new Error('GitHub is busy. Try again later.');
  return newer(await res.json(), build);
}

export async function installUpdate(u: Update, onProgress: (share: number) => void) {
  const sub = await Updater.addListener('progress', e => onProgress(Math.min(1, e.bytes / u.size)));
  try {
    return await Updater.install({ url: u.url, sha256: u.sha256 });
  } finally {
    void sub.remove();
  }
}

export const appVersion = async () => (isAndroid ? (await App.getInfo()).version : 'web preview');

import { defaults, migrate } from './model.mjs';
let dbPromise: Promise<IDBDatabase> | undefined;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open('chess-desk-react', 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains('data')) r.result.createObjectStore('data');
      };
      r.onsuccess = () => {
        const d = r.result;
        d.onversionchange = () => {
          d.close();
          dbPromise = undefined;
        };
        resolve(d);
      };
      r.onerror = () => reject(r.error);
      r.onblocked = () => reject(Error('Close other Chess Desk tabs and retry storage.'));
    });
    dbPromise.catch(() => {
      dbPromise = undefined;
    });
  }
  return dbPromise;
}
let tail: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>) {
  const p = tail.then(job);
  tail = p.catch(() => {});
  return p;
}
async function commit(state: any, restore = false) {
  const d = await db();
  return new Promise<void>((resolve, reject) => {
    const tx = d.transaction('data', 'readwrite'),
      store = tx.objectStore('data');
    if (restore) {
      store.delete('analysis-checkpoint');
      const old = store.get('state');
      old.onsuccess = () => {
        if (old.result !== undefined) store.put(old.result, 'recovery');
        store.put(state, 'state');
      };
    } else store.put(state, 'state');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || Error('Storage transaction failed'));
    tx.onabort = () => reject(tx.error || Error('Storage transaction aborted'));
  });
}
export function write(state: any) {
  const snapshot = structuredClone(state);
  return enqueue(async () => {
    await takeRecoveryPoint(snapshot.user);
    await commit(snapshot);
  });
}
async function get(key: string) {
  const d = await db();
  return new Promise<any>((resolve, reject) => {
    const r = d.transaction('data').objectStore('data').get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export function restoreBackup(state: any) {
  return enqueue(async () => {
    const next = migrate(state);
    await takeRecoveryPoint(next.user);
    await commit(next, true);
    const persisted = await get('state');
    if (JSON.stringify(persisted) !== JSON.stringify(next))
      throw Error('Restored data could not be verified. A recovery snapshot may be available.');
    return next;
  });
}
export async function recoveryBackup() {
  await tail;
  const s = await get('recovery');
  return s === undefined ? null : migrate(s);
}
export async function read() {
  await tail;
  const saved = await get('state');
  if (saved !== undefined) return migrate(saved);
  const old = localStorage.getItem('chessdesk-v1');
  const state = old ? migrate(JSON.parse(old)) : defaults();
  await write(state);
  return state;
}

// Checkpoint the active search independently from the potentially large game library.
async function putExtra(key: string, value: any) {
  const d = await db();
  return new Promise<void>((resolve, reject) => {
    const tx = d.transaction('data', 'readwrite'),
      store = tx.objectStore('data');
    if (value === null) store.delete(key);
    else store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || Error('Local write interrupted'));
  });
}
export const searchCheckpoint = () => get('analysis-checkpoint');
export const setCheckpoint = (value: any) => enqueue(() => putExtra('analysis-checkpoint', value));
let checkedUser = '',
  checkedDay = '',
  safetyWarning = '';
const localDate = () => new Date().toDateString();
export async function takeRecoveryPoint(user: string) {
  const day = localDate();
  if (checkedUser === user && checkedDay === day) return;
  try {
    const meta = (await get('daily-index')) || [];
    if (meta[0]?.day !== day || meta[0]?.user !== user) {
      const old = await get('state');
      if (!old || old.user !== user) return;
      const at = Date.now(),
        key = 'daily-' + at;
      const d = await db();
      await new Promise<void>((resolve, reject) => {
        const tx = d.transaction('data', 'readwrite'),
          store = tx.objectStore('data');
        store.put(old, key);
        store.put([{ key, at, user, day, count: old.games.length }, ...meta.slice(0, 2)], 'daily-index');
        for (const entry of meta.slice(2)) store.delete(entry.key);
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
    }
    checkedUser = user;
    checkedDay = day;
    safetyWarning = '';
  } catch {
    safetyWarning = 'Daily snapshot unavailable. Export a JSON backup.';
  }
}
export async function recoveryPoints(user: string) {
  await tail;
  const rows = (await get('daily-index')) || [];
  return { rows: rows.filter((r: any) => r.user === user), warning: safetyWarning };
}
export async function readPoint(key: string, user: string) {
  await tail;
  if (!/^daily-\d+$/.test(key)) throw Error('Invalid recovery key');
  const s = await get(key);
  if (!s || s.user !== user) throw Error('This recovery point is unavailable.');
  return migrate(s);
}

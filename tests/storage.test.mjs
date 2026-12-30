import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults } from '../src/model.mjs';
// Minimal transaction simulator. Browser IndexedDB remains an acceptance test.
function fakeDB() {
  let data = new Map(),
    fail = false;
  return {
    failNext() {
      fail = true;
    },
    open() {
      const req = {
        result: {
          objectStoreNames: { contains: () => true },
          transaction(_name, mode) {
            const tx = { error: null };
            const draft = new Map(data);
            let pending = 0,
              finished = false;
            const schedule = (fn) => {
              pending++;
              queueMicrotask(() => {
                try {
                  fn();
                } catch (e) {
                  tx.error = e;
                  finished = true;
                  tx.onabort?.();
                } finally {
                  pending--;
                  finish();
                }
              });
            };
            const finish = () => {
              if (pending || finished) return;
              queueMicrotask(() => {
                if (pending || finished) return;
                finished = true;
                if (mode === 'readwrite' && fail) {
                  fail = false;
                  tx.error = Error('Simulated quota failure');
                  tx.onabort?.();
                  return;
                }
                if (mode === 'readwrite') data = draft;
                tx.oncomplete?.();
              });
            };
            tx.objectStore = () => ({
              delete(key) {
                schedule(() => draft.delete(key));
              },
              get(key) {
                const r = {};
                schedule(() => {
                  r.result = structuredClone(draft.get(key));
                  r.onsuccess?.();
                });
                return r;
              },
              put(value, key) {
                schedule(() => draft.set(key, structuredClone(value)));
              },
            });
            return tx;
          },
        },
      };
      queueMicrotask(() => req.onsuccess?.());
      return req;
    },
  };
}
test('storage queue, verified restore, recovery snapshot and aborted writes', async () => {
  const mock = fakeDB();
  globalThis.indexedDB = mock;
  globalThis.localStorage = { getItem: () => null };
  const { read, write, restoreBackup, recoveryBackup } = await import('../src/storage.ts');
  const a = await read();
  assert.equal(a.user, defaults().user);
  const b = { ...a, target: 1700 },
    c = { ...a, target: 1800 };
  await Promise.all([write(b), write(c)]);
  assert.equal((await read()).target, 1800);
  assert.equal(await recoveryBackup(), null);
  const d = { ...a, target: 1900 };
  assert.equal((await restoreBackup(d)).target, 1900);
  assert.equal((await recoveryBackup()).target, 1800);
  mock.failNext();
  await assert.rejects(restoreBackup({ ...a, target: 2000 }), /quota/);
  assert.equal((await read()).target, 1900);
  assert.equal((await recoveryBackup()).target, 1800);
  await assert.rejects(restoreBackup({ version: 99 }), /Invalid/);
  assert.equal((await read()).target, 1900);
  await write(b);
  assert.equal((await read()).target, 1700);
});

test('automatic recovery protects the pre-write state, isolates the username, checkpoints clear on restore', async () => {
  const { recoveryPoints, readPoint, read, write, searchCheckpoint, setCheckpoint, restoreBackup } =
    await import('../src/storage.ts');
  const s = await read();
  const before = await recoveryPoints(s.user);
  assert.equal(before.rows.length, 1);
  const key = before.rows[0].key;
  assert.equal((await readPoint(key, s.user)).target, 1600);
  assert.equal((await recoveryPoints('different')).rows.length, 0);
  await assert.rejects(readPoint(key, 'different'), /unavailable/);
  await write({ ...s, target: 2100 });
  assert.equal((await recoveryPoints(s.user)).rows[0].key, key);
  await setCheckpoint({ key: 'test' });
  assert.equal((await searchCheckpoint()).key, 'test');
  await restoreBackup(s);
  assert.equal(await searchCheckpoint(), undefined);
});

import { parseInfo } from './engine-model.mjs';
// A single sequential UCI session. Cancellation destroys the worker, so stale
// bestmove messages cannot be attributed to another position or game.
export function createEngine(worker, { timeout } = {}) {
  let pending = null,
    closed = false;
  function fail(error) {
    if (!pending) return;
    const p = pending;
    pending = null;
    clearTimeout(p.timer);
    p.reject(error);
  }
  function finish(value) {
    if (!pending) return;
    const p = pending;
    pending = null;
    clearTimeout(p.timer);
    p.resolve(value);
  }
  function close(reason = 'Engine stopped') {
    if (closed) return;
    closed = true;
    fail(Error(reason));
    worker.terminate();
  }
  worker.onerror = (e) => close(e.message || 'Stockfish worker failed to load.');
  worker.onmessageerror = () => close('Stockfish worker message error.');
  worker.onmessage = (e) => {
    for (const line of String(e.data).split(/\r?\n/)) {
      if (!pending) continue;
      try {
        pending.handle(line.trim());
      } catch (err) {
        close(err.message || String(err));
      }
    }
  };
  function wait(handle, commands, limit = 60000) {
    if (closed) return Promise.reject(Error('Engine is closed.'));
    if (pending) return Promise.reject(Error('Engine is busy.'));
    return new Promise((resolve, reject) => {
      pending = {
        resolve,
        reject,
        handle,
        timer: setTimeout(() => close('Engine timed out. Try a lower depth or reload.'), timeout ?? limit),
      };
      try {
        commands.forEach((c) => worker.postMessage(c));
      } catch (e) {
        close(e.message || String(e));
      }
    });
  }
  async function ready() {
    await wait(
      (l) => {
        if (l === 'uciok') finish(null);
      },
      ['uci'],
    );
    await wait(
      (l) => {
        if (l === 'readyok') finish(null);
      },
      ['setoption name Hash value 16', 'setoption name MultiPV value 1', 'ucinewgame', 'isready'],
    );
  }
  // Give deep searches three minutes per position on slower devices.
  // Explicit timeouts still apply to both setup and evaluation.
  function evaluate(fen, depth, onProgress) {
    const turn = fen.split(' ')[1];
    let latest = null;
    return wait(
      (line) => {
        const info = parseInfo(line, turn);
        if (info && (!latest || info.depth >= latest.depth)) {
          latest = info;
          onProgress?.(info);
        }
        if (line.startsWith('bestmove ')) {
          if (!latest) {
            close('No exact evaluation was returned for this position.');
            return;
          }
          finish({ ...latest, best: line.split(/\s+/)[1] });
        }
      },
      [`position fen ${fen}`, `go depth ${depth}`],
      depth === 19 ? 180000 : 60000,
    );
  }
  // MultiPV is opt-in. Restore the single-line default before reusing the worker.
  async function candidates(fen, depth, count = 5, onProgress = undefined) {
    if (!Number.isInteger(count) || count < 1 || count > 6) throw Error('Invalid candidate count');
    const turn = fen.split(' ')[1],
      iterations = new Map();
    const lines = await wait(
      (line) => {
        if (line.startsWith('bestmove ')) {
          const complete = [...iterations.keys()]
            .sort((a, b) => b - a)
            .map((d) => iterations.get(d))
            .find((row) => row.size === count);
          if (!complete) {
            close('No complete set of engine choices.');
            return;
          }
          finish(Array.from({ length: count }, (_, i) => complete.get(i + 1)));
          return;
        }
        const index = Number(line.match(/\bmultipv (\d+)\b/)?.[1] || 1);
        if (index < 1 || index > count) return;
        const info = parseInfo(line, turn, index);
        if (!info?.pv.length) return;
        if (index === 1) onProgress?.(info);
        if (!iterations.has(info.depth)) iterations.set(info.depth, new Map());
        iterations.get(info.depth).set(index, { ...info, best: info.pv[0] });
      },
      ['setoption name MultiPV value ' + count, 'position fen ' + fen, 'go depth ' + depth],
      180000,
    );
    worker.postMessage('setoption name MultiPV value 1');
    return lines;
  }
  // Only the game report needs a second choice. Keep live/manual searches single-line.
  async function compare(fen, depth, progress) {
    const [top, next] = await candidates(fen, depth, 2, progress);
    const {kind,value,best,depth:actual} = next;
    return {...top, runnerUp: {kind,value,best,depth:actual}};
  }
  return { ready, evaluate, candidates, compare, close };
}

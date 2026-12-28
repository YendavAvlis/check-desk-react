import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { parts } from './silman-course.mjs';

GlobalWorkerOptions.workerSrc = worker;
// This reader is indexed to this specific scan. No file name, URL or bytes are sent to the server.
const fingerprint = '3f0bd0776e5ac27eec31a8dc804e36ee6d2e1fed68a674b0d43011b27e5e8dac';
const digest = async (data: ArrayBuffer) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
const toPDF = (page: number) => (page <= 523 ? page + 14 : page + 13);
const pageLabel = (n: number) => (n < 15 ? 'Front matter' : 'Printed p. ' + (n - (n <= 537 ? 14 : 13)));

function storage(key: string, op: 'load' | 'save' | 'remove', file?: Blob) {
  return new Promise<Blob | undefined>((resolve, reject) => {
    const open = indexedDB.open('chess-desk-endgame-book', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('copies');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction('copies', op === 'load' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('copies');
        const req =
          op === 'load' ? store.get(key) : op === 'remove' ? store.delete(key) : store.put(file!, key);
        tx.oncomplete = () => resolve(op === 'load' ? req.result : undefined);
        tx.onabort = () => reject(tx.error);
      } catch (e) {
        reject(e);
      } finally {
        db.close();
      }
    };
  });
}
function Sheet({ pdf, n, zoom }: { pdf: PDFDocumentProxy; n: number; zoom: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, message] = useState('Rendering page…');
  useEffect(() => {
    let active = true,
      task: ReturnType<Awaited<ReturnType<typeof pdf.getPage>>['render']>;
    (async () => {
      const page = await pdf.getPage(n);
      if (!active) return;
      const view = page.getViewport({ scale: 2.5 });
      const el = canvas.current!;
      el.width = Math.ceil(view.width);
      el.height = Math.ceil(view.height);
      task = page.render({ canvas: el, viewport: view });
      await task.promise;
      if (active) {
        message('');
        page.cleanup();
      }
    })().catch(() => {
      if (active) message('This page could not be rendered. Try reopening the reader.');
    });
    return () => {
      active = false;
      task?.cancel();
    };
  }, [n, pdf]);
  return (
    <div tabIndex={0} className="sc-paper">
      {status && <p role="status">{status}</p>}
      <canvas
        role="img"
        aria-label={pageLabel(n)}
        hidden={!!status}
        ref={canvas}
        style={{ width: zoom + '%' }}
      />
    </div>
  );
}
export default function Reader({ start, close, user }: { start: number; close: () => void; user: string }) {
  const key = new URL(import.meta.env.BASE_URL, location.href).pathname + ':' + user;
  const modal = useRef<HTMLDialogElement>(null);
  const [num, go] = useState(toPDF(start)),
    [pdf, setPdf] = useState<PDFDocumentProxy>(),
    [zoom, setZoom] = useState(100);
  const [pending, setPending] = useState(true),
    [error, warn] = useState(''),
    [cached, cache] = useState(false);
  const job = useRef<ReturnType<typeof getDocument>>(undefined);
  const mounted = useRef(false);
  async function read(file?: Blob, save = false) {
    setPending(true);
    warn('');
    try {
      if (!file) return;
      if (file.size !== 41922617)
        throw Error(
          'Choose the same 543-page PDF used for this course. Other scans have different page links.',
        );
      const bytes = await file.arrayBuffer();
      if ((await digest(bytes)) !== fingerprint)
        throw Error('This is a different scan. Choose the original 543-page PDF to match the exercises.');
      if (!mounted.current) return;
      const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, useWasm: false });
      job.current = task;
      const doc = await task.promise;
      if (!mounted.current || job.current !== task) return;
      setPdf(doc);
      if (save) {
        try {
          await storage(key, 'save', new Blob([file], { type: 'application/pdf' }));
          cache(true);
        } catch {
          warn('Storage is unavailable. The PDF is open for this session only.');
        }
      }
    } catch (e) {
      warn(e instanceof Error ? e.message : 'The PDF could not be opened.');
    } finally {
      if (mounted.current) setPending(false);
    }
  }
  useEffect(() => {
    const d = modal.current!;
    d.showModal();
    mounted.current = true;
    let here = true;
    storage(key, 'load')
      .then((file) => {
        if (here) {
          cache(!!file);
          void read(file);
        }
      })
      .catch(() => {
        if (here) setPending(false);
      });
    return () => {
      here = false;
      mounted.current = false;
      d.close();
      void job.current?.destroy();
    };
  }, []);
  async function remove() {
    if (
      !confirm(
        'Remove this PDF from Chess Desk on this device? Your original file and progress will stay intact.',
      )
    )
      return;
    try {
      await storage(key, 'remove');
      cache(false);
      setPdf(undefined);
      warn('');
      void job.current?.destroy();
      job.current = undefined;
    } catch {
      warn('Could not remove the local copy. Try again.');
    }
  }
  return (
    <dialog className="sc-reader" aria-label="Book reader" ref={modal} onCancel={close}>
      <div className="sc-row">
        <b>
          <BookOpen /> Silman’s Complete Endgame Course
        </b>
        <button aria-label="Close reader" onClick={close}>
          <X />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {pending ? (
        <p role="status">Opening your copy…</p>
      ) : pdf ? (
        <>
          <div className="sc-row sc-bar">
            <button aria-label="Previous page" disabled={num === 1} onClick={() => go(num - 1)}>
              <ChevronLeft />
            </button>
            <form
              key={num}
              onSubmit={(e) => {
                e.preventDefault();
                go(Number(new FormData(e.currentTarget).get('page')));
              }}
            >
              <label>
                PDF{' '}
                <input
                  aria-label="PDF page"
                  required
                  type="number"
                  name="page"
                  min={1}
                  max={pdf.numPages}
                  defaultValue={num}
                />
              </label>
              <button>Go</button>
            </form>
            <button aria-label="Next page" disabled={num === pdf.numPages} onClick={() => go(num + 1)}>
              <ChevronRight />
            </button>
            <small aria-live="polite">
              {pageLabel(num)} · {pdf.numPages} pages
            </small>
            <button aria-label="Zoom out" disabled={zoom === 100} onClick={() => setZoom(zoom - 25)}>
              <ZoomOut />
            </button>
            <button aria-label="Zoom in" disabled={zoom === 250} onClick={() => setZoom(zoom + 25)}>
              <ZoomIn />
            </button>
          </div>
          <Sheet key={num} pdf={pdf} n={num} zoom={zoom} />
          <select aria-label="Jump to book section" value="" onChange={(e) => go(+e.target.value)}>
            <option value="" disabled>
              Jump to a section…
            </option>
            <option value="1">Front matter</option>
            {parts.map((p) => (
              <optgroup key={p.id} label={'Part ' + p.id + ' · ' + p.title}>
                <option value={toPDF(p.page)}>
                  Part {p.id} · {p.title}
                </option>
                {p.topics.map((t) => (
                  <option key={t.page} value={toPDF(t.page)}>
                    {t.name} · p. {t.page}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value={toPDF(525)}>Further reading</option>
          </select>
        </>
      ) : (
        <div className="sc-link">
          <h2>Read page {start} from your copy</h2>
          <p>
            Choose your original 543-page PDF of Jeremy Silman’s 2007 edition. Chess Desk checks that the scan
            matches the page links, then stores a private copy in this browser for offline reading.
          </p>
          <p>
            The PDF stays on this device and is excluded from sync and backups. All guided lessons and workbook
            boards work without it.
          </p>
          <label>
            Link your PDF
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void read(f, true);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      )}
      {cached && !pending && (
        <div className="sc-row">
          <small>Saved on this device only</small>
          <button onClick={remove}>
            <Trash2 /> Remove PDF
          </button>
        </div>
      )}
    </dialog>
  );
}

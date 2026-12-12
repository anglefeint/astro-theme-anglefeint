import { getDataLabels } from './labels.js';
import { createReaderProgress } from './reader-progress.js';
import { mountReaderFrame } from './reader-frame.js';
import { paginateText } from './text-pages.js';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Local iframe document: no remote HTML, native PDF plugin or Archive scripts.
export function mountReader({
  frame,
  record,
  signal,
  locale,
  onReady,
  progress: sharedProgress,
  onStatus,
}) {
  const t = getDataLabels(locale).reader;
  let fetchController,
    textPages,
    task,
    pdf,
    renderTask,
    timer,
    generation = 0,
    disposed = false;
  let initialLoad = true;
  let stopProgress = () => {};
  const stop = () => {
    clearTimeout(timer);
    stopProgress();
    generation++;
    fetchController?.abort();
    fetchController = undefined;
    renderTask?.cancel();
    renderTask = undefined;
    delete frame.dataset.readerReady;
    delete frame.dataset.readerScale;
    void task?.destroy().catch(() => {});
    task = undefined;
  };
  signal.addEventListener(
    'abort',
    () => {
      disposed = true;
      stop();
    },
    { once: true }
  );
  mountReaderFrame(frame, {
    signal,
    async onDocument(doc) {
      if (signal.aborted) return;
      doc.documentElement.lang = locale || 'en';
      doc.title = record.title;
      const style = doc.createElement('style');
      style.textContent = `
      *{box-sizing:border-box}[hidden]{display:none!important}html,body{height:100%;margin:0}body{display:grid;grid-template-rows:auto minmax(0,1fr);background:#07100e;color:#c8ddd3;font:12px/1.5 ui-monospace,Consolas,monospace;color-scheme:dark}
      header{display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding:8px 10px;border-bottom:1px solid #31584a;background:#0b1c16}button,input{font:inherit;color:inherit;background:#08140f;border:1px solid #365f4d;border-radius:0;min-height:32px}button{cursor:pointer;padding:4px 9px}button:hover{background:#18382a}button:disabled{opacity:.4;cursor:default}button:focus-visible,input:focus-visible{outline:2px solid #8df2be;outline-offset:1px}input{width:54px;text-align:center}header>span:first-child{margin-right:auto;color:#8db6a4;font-size:10px}main{overflow:auto;padding:20px 12px;scrollbar-width:thin}#sheet{margin:auto;width:fit-content}canvas,img{display:block;height:auto;background:#eee9da;box-shadow:0 6px 26px #0008}#status{padding:20px;max-width:560px;margin:30px auto;border-left:2px solid #85dab0;color:#b3d2c2;overflow-wrap:anywhere}#transfer-progress{display:block;width:100%;height:10px;margin:16px 0 8px;accent-color:#83efb5;color:#83efb5;background:#14271d}#transfer-progress::-webkit-progress-bar{background:#14271d}#transfer-progress::-webkit-progress-value{background:#83efb5}#transfer-progress::-moz-progress-bar{background:#83efb5}#transfer-detail{color:#8eb39f;font-size:11px;min-height:17px}#retry{margin-top:12px}details{max-width:800px;margin:20px auto;white-space:pre-wrap}summary{color:#8fe0b6;cursor:pointer}#copy{line-height:1.8}#prose{max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;background:#e8e6d9;color:#1a241e;padding:24px;line-height:1.8}#position{color:#8db6a4;min-width:36px}button[aria-pressed=true]{color:#06130d;background:#8bdeb3} #loading-activity{display:block;width:14px;height:14px;margin-bottom:12px;border:2px solid #31584a;border-top-color:#a6cbb6;border-radius:50%;animation:reader-working 1s linear infinite}@keyframes reader-working{to{transform:rotate(360deg)}} @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}#loading-activity{animation:none}}
    `;
      doc.head.append(style);
      const el = (tag, text) => {
        const n = doc.createElement(tag);
        if (text !== undefined) n.textContent = text;
        return n;
      };
      const header = el('header'),
        main = el('main'),
        sheet = el('div'),
        status = el('div');
      sheet.id = 'sheet';
      status.id = 'status';
      status.setAttribute('role', 'status');
      const statusText = el('div'),
        retry = el('button', `[ ${t.retry} ]`);
      retry.id = 'retry';
      retry.hidden = true;
      const meter = el('progress'),
        transfer = el('div');
      meter.max = 100;
      meter.value = 0;
      meter.hidden = Boolean(sharedProgress);
      meter.id = 'transfer-progress';
      meter.setAttribute('aria-label', t.progress);
      transfer.id = 'transfer-detail';
      const activity = el('span');
      activity.id = 'loading-activity';
      activity.hidden = true;
      activity.setAttribute('aria-hidden', 'true');
      status.append(activity, statusText, meter, transfer, retry);
      const progress =
        sharedProgress || createReaderProgress({ meter, detail: transfer, activity });
      stopProgress = () => {
        if (!initialLoad || !sharedProgress) progress.dispose();
      };
      const mode = el(
        'span',
        `${record.recordId} / ${record.reader === 'scan' ? t.scan : record.reader === 'text' ? t.prose : t.pdf}`
      );
      header.append(mode);
      let page = record.scan?.startPage || 1,
        scale = 1,
        count = record.scan?.leaves.length || 0;
      const control = (label, action) => {
        const n = el('button', label);
        n.type = 'button';
        n.addEventListener('click', action, { signal });
        header.append(n);
        return n;
      };
      const previous = control('‹', () => change(page - 1));
      previous.setAttribute('aria-label', t.previous);
      const input = el('input');
      input.type = 'number';
      input.min = '1';
      input.setAttribute('aria-label', t.page);
      header.append(input);
      const position = el('span');
      position.id = 'position';
      header.append(position);
      const next = control('›', () => change(page + 1));
      next.setAttribute('aria-label', t.next);
      control('−', () => zoom(scale / 1.25)).setAttribute('aria-label', `${t.zoom} −`);
      control('+', () => zoom(scale * 1.25)).setAttribute('aria-label', `${t.zoom} +`);
      control(t.fit, () => zoom(1));
      const details = el('details'),
        summary = el('summary', t.text),
        copy = el('div');
      copy.id = 'copy';
      details.append(summary, copy);
      details.hidden = true;
      main.append(status, sheet, details);
      doc.body.replaceChildren(header, main);
      function message(text, failed = false, phase = 'receiving') {
        status.hidden = false;
        statusText.textContent = text;
        retry.hidden = !failed;
        if (failed) progress.failed();
        else if (phase === 'rendering') progress.rendering();
        else if (!initialLoad || !sharedProgress) progress.reset();
        onStatus?.(text, failed);
        main.setAttribute('aria-busy', String(!failed));
      }
      function controls() {
        input.value = String(page);
        input.max = String(count);
        position.textContent = `/ ${count || '—'}`;
        previous.disabled = page <= 1 || !count;
        next.disabled = page >= count || !count;
        input.disabled = !count;
      }
      async function change(value) {
        if (!count || disposed) return;
        page = Math.max(1, Math.min(count, Math.trunc(value) || 1));
        await render();
      }
      function zoom(value) {
        if (!count || disposed) return;
        scale = Math.min(2.5, Math.max(0.5, value));
        void render();
      }
      input.addEventListener('change', () => void change(Number(input.value)), { signal });
      async function render() {
        if (disposed) return;
        clearTimeout(timer);
        renderTask?.cancel();
        const current = ++generation;
        controls();
        delete frame.dataset.readerReady;
        sheet.hidden = true;
        sheet.replaceChildren();
        copy.textContent = '';
        details.hidden = true;
        message(t.rendering, false, 'rendering');
        timer = setTimeout(() => {
          if (current === generation) {
            generation++;
            renderTask?.cancel();
            message(t.failed, true);
          }
        }, 25000);
        try {
          if (record.reader === 'text') {
            const prose = el('article', textPages[page - 1]);
            prose.id = 'prose';
            prose.style.fontSize = `${18 * scale}px`;
            prose.style.width = `${Math.min(main.clientWidth - 24, 820)}px`;
            sheet.append(prose);
          } else if (record.reader === 'scan') {
            const image = el('img');
            image.alt = `${record.title} — ${t.page} ${page}`;
            image.referrerPolicy = 'no-referrer';
            image.style.width = `${Math.round(Math.min(main.clientWidth - 24, 1000) * scale)}px`;
            const loaded = new Promise((resolve, reject) => {
              image.onload = resolve;
              image.onerror = () => {
                if (record.scan.fallbackImageUrl && !image.dataset.fallback) {
                  image.dataset.fallback = 'true';
                  image.src = record.scan.fallbackImageUrl.replace(
                    '{leaf}',
                    String(record.scan.leaves[page - 1]).padStart(4, '0')
                  );
                } else reject(new Error('Scan image failed to load'));
              };
            });
            image.src = record.scan.imageUrl.replace(
              '{leaf}',
              String(record.scan.leaves[page - 1]).padStart(4, '0')
            );
            sheet.append(image);
            await loaded;
          } else {
            const source = await pdf.getPage(page);
            if (current !== generation) return;
            const natural = source.getViewport({ scale: 1 });
            const cssWidth = Math.min(main.clientWidth - 24, 1100) * scale;
            const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
            const viewport = source.getViewport({
              scale: Math.min(
                (cssWidth * ratio) / natural.width,
                Math.sqrt(12000000 / (natural.width * natural.height))
              ),
            });
            const canvas = el('canvas');
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            canvas.style.width = `${cssWidth}px`;
            canvas.setAttribute('aria-label', `${record.title} — ${t.page} ${page}`);
            sheet.append(canvas);
            renderTask = source.render({ canvasContext: canvas.getContext('2d'), viewport });
            await renderTask.promise;
            const text = await source.getTextContent();
            if (current !== generation) return;
            copy.textContent = text.items.map((item) => item.str || '').join(' ');
          }
          if (current !== generation || disposed) return;
          clearTimeout(timer);
          const completed = await progress.ready();
          if (!completed || current !== generation || disposed) return;
          sheet.hidden = false;
          details.hidden = !copy.textContent;
          status.hidden = true;
          onReady?.();
          main.setAttribute('aria-busy', 'false');
          frame.dataset.readerReady = String(page);
          frame.dataset.readerScale = String(scale);
          main.scrollTop = 0;
        } catch (error) {
          if (current === generation && !disposed) {
            clearTimeout(timer);
            message(t.failed, true);
            console.warn('[DL Data reader]', error);
          }
        }
      }
      async function load() {
        stop();
        if (disposed) return;
        pdf = undefined;
        textPages = undefined;
        page = record.scan?.startPage || 1;
        scale = 1;
        sheet.hidden = true;
        sheet.replaceChildren();
        copy.textContent = '';
        details.hidden = true;
        count = record.scan?.leaves.length || 0;
        controls();
        message(t.loading);
        initialLoad = false;
        if (record.reader === 'scan') {
          await render();
          return;
        }
        const current = generation;
        timer = setTimeout(() => {
          if (current === generation) {
            stop();
            message(t.failed, true);
          }
        }, 25000);
        try {
          if (record.reader === 'text') {
            fetchController = new AbortController();
            const response = await fetch(record.previewUrl || record.sourceUrl, {
              signal: fetchController.signal,
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
            });
            if (!response.ok) throw new Error(`Text source returned ${response.status}`);
            const text = await response.text();
            if (current !== generation || disposed) return;
            if (!text.trim() || text.length > 20000000) throw new Error('Invalid text source');
            textPages = paginateText(text);
            count = textPages.length;
            await render();
            return;
          }
          const lib = await import('pdfjs-dist/build/pdf.mjs');
          if (current !== generation || disposed) return;
          lib.GlobalWorkerOptions.workerSrc = workerUrl;
          task = lib.getDocument({
            url: record.previewUrl || record.sourceUrl,
            isEvalSupported: false,
            enableXfa: false,
            useSystemFonts: true,
          });
          task.onProgress = ({ loaded, total }) => {
            if (current !== generation || disposed) return;
            const phase = progress.receive(loaded, total);
            if (phase) statusText.textContent = phase === 'processing' ? t.processing : t.receiving;
          };
          const loadedPdf = await task.promise;
          if (current !== generation || disposed) return;
          pdf = loadedPdf;
          count = pdf.numPages;
          await render();
        } catch (error) {
          if (current === generation && !disposed) {
            clearTimeout(timer);
            message(t.failed, true);
            console.warn('[DL Data reader]', error);
          }
        }
      }
      retry.addEventListener(
        'click',
        () => {
          if (record.reader === 'scan' || pdf || textPages) void render();
          else void load();
        },
        { signal }
      );
      void load();
    },
  });
}

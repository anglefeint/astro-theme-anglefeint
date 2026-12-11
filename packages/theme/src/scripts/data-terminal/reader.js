import { transferProgress, byteSize } from './transfer-progress.js';
import { paginateText } from './text-pages.js';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Local iframe document: no remote HTML, native PDF plugin or Archive scripts.
export function mountReader({ frame, record, signal, locale }) {
  const zh = locale === 'zh';
  const t = zh
    ? {
        loading: '正在读取原始资料…',
        receiving: '正在接收 PDF',
        rendering: '正在绘制页面…',
        progress: '资料加载进度',
        failed: '读取失败。可重试，或使用窗口底部的原始来源。',
        retry: '重试',
        previous: '上一页',
        next: '下一页',
        page: '页码',
        fit: '适宽',
        zoom: '缩放',
        text: '本页文字',
        scan: '原始扫描件',
        pdf: 'PDF 正文',
        prose: '正文 · 阅读分段',
      }
    : {
        loading: 'Reading source…',
        receiving: 'Receiving PDF',
        rendering: 'Rendering page…',
        progress: 'Source loading progress',
        failed: 'Could not read this source. Retry or use the original source below.',
        retry: 'Retry',
        previous: 'Previous page',
        next: 'Next page',
        page: 'Page',
        fit: 'Fit width',
        zoom: 'Zoom',
        text: 'Page text',
        scan: 'Original scan',
        pdf: 'PDF document',
        prose: 'Text · reading segments',
      };
  let fetchController,
    textPages,
    task,
    pdf,
    renderTask,
    timer,
    generation = 0,
    disposed = false;
  const stop = () => {
    clearTimeout(timer);
    generation++;
    fetchController?.abort();
    renderTask?.cancel();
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
  frame.addEventListener(
    'load',
    async () => {
      if (signal.aborted) return;
      const doc = frame.contentDocument;
      if (!doc) return;
      doc.documentElement.lang = zh ? 'zh' : 'en';
      doc.title = record.title;
      const style = doc.createElement('style');
      style.textContent = `
      *{box-sizing:border-box}[hidden]{display:none!important}html,body{height:100%;margin:0}body{display:grid;grid-template-rows:auto minmax(0,1fr);background:#07100e;color:#c8ddd3;font:12px/1.5 ui-monospace,Consolas,monospace;color-scheme:dark}
      header{display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding:8px 10px;border-bottom:1px solid #31584a;background:#0b1c16}button,input{font:inherit;color:inherit;background:#08140f;border:1px solid #365f4d;border-radius:0;min-height:32px}button{cursor:pointer;padding:4px 9px}button:hover{background:#18382a}button:disabled{opacity:.4;cursor:default}button:focus-visible,input:focus-visible{outline:2px solid #8df2be;outline-offset:1px}input{width:54px;text-align:center}header>span:first-child{margin-right:auto;color:#8db6a4;font-size:10px}main{overflow:auto;padding:20px 12px;scrollbar-width:thin}#sheet{margin:auto;width:fit-content}canvas,img{display:block;height:auto;background:#eee9da;box-shadow:0 6px 26px #0008}#status{padding:20px;max-width:560px;margin:30px auto;border-left:2px solid #85dab0;color:#b3d2c2;overflow-wrap:anywhere}#transfer-progress{display:block;width:100%;height:10px;margin:16px 0 8px;accent-color:#83efb5;color:#83efb5;background:#14271d}#transfer-progress::-webkit-progress-bar{background:#14271d}#transfer-progress::-webkit-progress-value{background:#83efb5}#transfer-progress::-moz-progress-bar{background:#83efb5}#transfer-detail{color:#8eb39f;font-size:11px;min-height:17px}#retry{margin-top:12px}details{max-width:800px;margin:20px auto;white-space:pre-wrap}summary{color:#8fe0b6;cursor:pointer}#copy{line-height:1.8}#prose{max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;background:#e8e6d9;color:#1a241e;padding:24px;line-height:1.8}#position{color:#8db6a4;min-width:36px}button[aria-pressed=true]{color:#06130d;background:#8bdeb3} @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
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
      meter.id = 'transfer-progress';
      meter.setAttribute('aria-label', t.progress);
      transfer.id = 'transfer-detail';
      status.append(statusText, meter, transfer, retry);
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
      function message(text, failed = false) {
        status.hidden = false;
        statusText.textContent = text;
        retry.hidden = !failed;
        meter.hidden = failed;
        meter.removeAttribute('value');
        transfer.textContent = '';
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
        sheet.replaceChildren();
        copy.textContent = '';
        details.hidden = true;
        message(t.rendering);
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
            details.hidden = !copy.textContent;
          }
          if (current !== generation || disposed) return;
          clearTimeout(timer);
          status.hidden = true;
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
        count = record.scan?.leaves.length || 0;
        controls();
        message(t.loading);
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
            const progress = transferProgress(loaded, total);
            statusText.textContent = t.receiving;
            if (progress.percent !== undefined) meter.value = progress.percent;
            else meter.removeAttribute('value');
            transfer.textContent = progress.total
              ? `${byteSize(progress.loaded)} / ${byteSize(progress.total)} · ${progress.percent}%`
              : progress.loaded
                ? byteSize(progress.loaded)
                : '';
          };
          pdf = await task.promise;
          if (current !== generation || disposed) return;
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
    { once: true, signal }
  );
  frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>';
}

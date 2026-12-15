'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

// Only a local object URL may be rendered here. The modules and fonts are
// same-origin assets. The original paper never goes through the note service.
const assets = '/reader/view/';
async function engine() {
  if (window.localViewer) return window.localViewer();
  if (!window.pdfjsLib)
    await new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.type = 'module';
      tag.src = assets + 'pdf.min.mjs';
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.append(tag);
    });
  const js = window.pdfjsLib;
  js.GlobalWorkerOptions.workerSrc = assets + 'pdf.worker.min.mjs';
  return js;
}

function Sheet({ index, doc, width, ratio, watch }) {
  const box = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const node = box.current;
    const observer = new IntersectionObserver(([entry]) => setShow(entry.isIntersecting), {
      root: watch.current,
      rootMargin: '700px 0px',
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [watch]);
  useEffect(() => {
    if (!show || !width) return;
    const node = box.current;
    let cancelled = false,
      task,
      layer;
    async function draw() {
      const page = await doc.getPage(index);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      const view = page.getViewport({ scale: width / base.width });
      const density = Math.min(
        2,
        window.devicePixelRatio || 1,
        4096 / Math.max(view.width, view.height),
      );
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(view.width * density);
      canvas.height = Math.floor(view.height * density);
      node.style.aspectRatio = base.width + '/' + base.height;
      node.replaceChildren(canvas);
      task = page.render({
        canvas,
        canvasContext: canvas.getContext('2d'),
        viewport: view,
        transform: [density, 0, 0, density, 0, 0],
      });
      await task.promise;
      if (cancelled) return;
      const js = await engine();
      if (cancelled) return;
      const text = document.createElement('div');
      text.className = 'rd-text';
      text.style.setProperty('--total-scale-factor', view.scale * (view.userUnit || 1));
      node.append(text);
      layer = new js.TextLayer({
        textContentSource: page.streamTextContent(),
        container: text,
        viewport: view,
      });
      await layer.render();
    }
    draw().catch(() => {
      if (!cancelled && !node.querySelector('canvas'))
        node.textContent = '이 페이지를 열 수 없어요.';
    });
    return () => {
      cancelled = true;
      task?.cancel();
      layer?.cancel();
      node.replaceChildren();
    };
  }, [show, width, index, doc]);
  return (
    <div
      aria-label={index + '쪽'}
      className="rd-page"
      ref={box}
      data-page={index}
      style={{ width, aspectRatio: ratio }}
    />
  );
}

export default function Paper({ src, close, addQuote, addFrame, positionKey }) {
  const rail = useRef(null),
    input = useRef(null);
  const [file, setFile] = useState(null),
    [failure, setFailure] = useState(false);
  const [size, setSize] = useState(0),
    [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1),
    [quote, setQuote] = useState(null);
  const restored = useRef(false);
  const fingerprint = file?.doc.fingerprints?.[0];
  const key = positionKey && fingerprint ? positionKey + '-' + fingerprint : '';
  const move = useCallback((number) => {
    const target = Math.min(file?.doc.numPages || 1, Math.max(1, Number(number) || 1));
    const dest = rail.current?.children[target - 1];
    if (dest) {
      rail.current.scrollTop = dest.offsetTop;
      input.current.value = String(target);
    }
  }, [file]);
  useEffect(() => {
    let cancelled = false,
      task;
    async function load() {
      if (!src.startsWith('blob:')) throw Error('local file required');
      const js = await engine();
      const bytes = await (await fetch(src)).arrayBuffer();
      if (cancelled) return;
      const settings = window.localViewer
        ? {}
        : {
            cMapUrl: assets + 'cmaps/',
            cMapPacked: true,
            standardFontDataUrl: assets + 'standard_fonts/',
            wasmUrl: assets + 'wasm/',
          };
      task = js.getDocument({ data: bytes, ...settings, isEvalSupported: false });
      const doc = await task.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (!cancelled) setFile({ doc, ratio: first.width / first.height });
    }
    load().catch(() => {
      if (!cancelled) setFailure(true);
    });
    const observer = new ResizeObserver(([entry]) =>
      setSize(Math.max(0, Math.floor(entry.contentRect.width - 24))),
    );
    observer.observe(rail.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      task?.destroy();
    };
  }, [src]);
  useEffect(() => {
    if (!file || !size || restored.current) return;
    const frame = requestAnimationFrame(() => {
      let last = 1;
      try {
        if (key) last = parseInt(localStorage.getItem(key), 10) || 1;
      } catch {
        /* storage disabled */
      }
      move(last);
      restored.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [file, size, key, move]);
  // Saving a page number must not upload the PDF or touch the note revision.
  useEffect(() => {
    if (!key || !restored.current) return;
    try {
      localStorage.setItem(key, String(page));
    } catch {
      /* keep reading without storage */
    }
  }, [page, key]);
  function update(e) {
    const el = e.currentTarget;
    const n = Array.from(el.children).findIndex(
      (item) => item.offsetTop + item.offsetHeight >= el.scrollTop + el.clientHeight * 0.33,
    );
    if (n >= 0) {
      setPage(n + 1);
      if (input.current && document.activeElement !== input.current)
        input.current.value = String(n + 1);
    }
  }
  function select() {
    const range = window.getSelection();
    const text = range?.toString().trim();
    if (
      !text ||
      !rail.current.contains(range.anchorNode) ||
      !rail.current.contains(range.focusNode)
    ) {
      setQuote(null);
      return;
    }
    const source = range.getRangeAt(0).startContainer;
    const owner = source.nodeType === 1 ? source : source.parentElement;
    setQuote({ page: owner.closest('[data-page]')?.dataset.page || page, text });
  }
  function scale(delta) {
    const was = page;
    setZoom((v) => Math.max(0.75, Math.min(2, v + delta)));
    requestAnimationFrame(() => move(was));
  }
  return (
    <section className="rd-pdf" aria-label="연결한 논문 원문">
      <div className="rd-pdfbar">
        {file && (
          <>
            <button onClick={() => move(page - 1)} aria-label="이전 쪽" disabled={page === 1}>
              ‹
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                move(input.current.value);
                input.current.blur();
              }}
            >
              <input
                aria-label="페이지"
                type="number"
                min="1"
                max={file.doc.numPages}
                ref={input}
                defaultValue="1"
              />{' '}
              / {file.doc.numPages}
            </form>
            <button
              onClick={() => move(page + 1)}
              aria-label="다음 쪽"
              disabled={page === file.doc.numPages}
            >
              ›
            </button>
            <button onClick={() => scale(-0.25)} aria-label="축소">
              −
            </button>
            <button onClick={() => scale(0.25)} aria-label="확대">
              ＋
            </button>
          </>
        )}
        <a href={src} target="_blank" rel="noreferrer">
          별도 창
        </a>
        <button onClick={close}>닫기</button>
      </div>
      <div className="rd-scroll" ref={rail} onScroll={update} onMouseUp={select} onKeyUp={select}>
        {!file ? (
          <p>{failure ? '본문을 표시할 수 없어요. 별도 창에서 열어 보세요.' : '원문을 여는 중…'}</p>
        ) : (
          Array.from({ length: file.doc.numPages }, (_, i) => (
            <Sheet
              key={i}
              index={i + 1}
              doc={file.doc}
              ratio={file.ratio}
              width={Math.floor(zoom * size)}
              watch={rail}
            />
          ))
        )}
      </div>
      {quote && (
        <div className="rd-capture" role="group" aria-label={quote.page + '쪽 발췌'}>
          <p>
            {quote.text.length > 90
              ? quote.text.slice(0, 43) + ' … ' + quote.text.slice(-43)
              : quote.text}
          </p>
          <span>{quote.page}쪽</span>
          {[
            [addQuote, '원문 메모'],
            [addFrame, '문장집에 담기'],
          ].map(([action, label]) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                action(quote);
                setQuote(null);
                window.getSelection()?.removeAllRanges();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

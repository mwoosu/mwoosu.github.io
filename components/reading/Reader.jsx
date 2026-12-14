'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Paper from './Paper.jsx';
import { FrameEditor } from './Frames.jsx';
import { appendFrame, frameName, framesOf } from './frames.js';
import { SiteHeader } from '../SiteHeader';
import { checkedAt, fiveCs, journalRows, skim, skimFlags } from './questions.js';
import { sources } from './references.js';

const icons = {
  float: 'M4 17H2V4h19v5M10 12h12v9H10zM5 7l4 4M5 11h4V7',
  mark: 'M6 3h12v18l-6-4-6 4z',
  more: 'M5 12h.2M12 12h.2M19 12h.2',
};
function Icon({ name, size = 16 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={name === 'more' ? 3.5 : 1.7}
    >
      <path d={icons[name]} />
    </svg>
  );
}
function Out({ href, children, ...props }) {
  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
function Pair({ text, lang }) {
  return (
    <>
      {lang !== 'en' && <span lang="ko">{text[1]}</span>}
      {lang !== 'ko' && <span lang="en">{text[0]}</span>}
    </>
  );
}

const getPDF = (pdf, page) => pdf.split('#')[0] + '#page=' + page;

// The initial space is a minimum. Long notes grow without a nested scrollbar.
function Line({
  name,
  label,
  value,
  placeholder,
  write,
  flush,
  remember,
  english = false,
  rows = 3,
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el.ownerDocument.defaultView.CSS.supports('field-sizing', 'content')) return;
    let width = -1;
    function fit() {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }
    fit();
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== width) {
        width = entry.contentRect.width;
        fit();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);
  return (
    <textarea
      id={'line-' + name}
      data-field={name}
      className="rd-line-text"
      ref={ref}
      rows={rows}
      aria-label={label}
      value={value || ''}
      placeholder={placeholder}
      lang={english ? 'en' : undefined}
      spellCheck={english}
      onChange={(e) => write(e.target.value)}
      onFocus={remember}
      onSelect={remember}
      onBlur={(e) => {
        remember(e);
        flush();
      }}
    />
  );
}

function Pointers({ steps, pdf, visit, lang }) {
  if (!steps.length) return null;
  return (
    <div className="rd-pointers">
      {steps.flatMap((s) =>
        [s.page, s.extra].filter(Boolean).map((page, i) => {
          const location = (i ? '' : s.name + ' · ') + 'p. ' + page;
          return pdf ? (
            <button
              type="button"
              key={s.key + '-' + page}
              title={s.text[lang === 'en' ? 0 : 1]}
              onClick={() => visit(page)}
            >
              {location} ↗
            </button>
          ) : (
            <span key={s.key + '-' + page}>{location}</span>
          );
        }),
      )}
    </div>
  );
}

function ReadingSheet({ b, x, edit, lang, list, pdf, visit, flush, cursor, bank, toast }) {
  const sheet = useRef(null);
  const initial = useRef(
    cursor.current?.name || (b.focus === 'draft' ? frameName(framesOf(b)[0].id, 'mine') : b.focus),
  );
  const earlier = useRef(b.answers);
  const rows = journalRows(list, earlier.current);
  const flags = skimFlags(b.skim);
  const english = lang === 'en';
  function remember(e) {
    const el = e.currentTarget;
    cursor.current = { name: el.dataset.field, start: el.selectionStart, end: el.selectionEnd };
  }
  // Restore a writing position only on opening a paper or moving to the floating
  // window. Updates to the note or to the PDF must never reset the scroll.
  useEffect(() => {
    const name = initial.current;
    const el = Array.from(sheet.current.querySelectorAll('textarea')).find(
      (t) => t.dataset.field === name,
    );
    if (!el) return;
    const w = el.ownerDocument.defaultView;
    const frame = w.requestAnimationFrame(() => {
      const pos = cursor.current;
      if (pos?.name === name) el.setSelectionRange(pos.start, pos.end);
      const rect = el.getBoundingClientRect();
      if (rect.top < 42 || rect.top > w.innerHeight - 64) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
    return () => w.cancelAnimationFrame(frame);
  }, []);
  function line(name, label, placeholder, answer = false) {
    const value = answer ? b.answers?.[name] : b[name];
    const write = (text) => {
      const patch = answer ? { answers: { ...b.answers, [name]: text } } : { [name]: text };
      edit({ ...patch, focus: name });
    };
    return <Line {...{ name, label, value, placeholder, write, flush, remember }} />;
  }
  function item(row) {
    const { key, text, url, cite, stem, steps } = row;
    const label = text[lang === 'en' ? 0 : 1];
    return (
      <section className="rd-question" key={key} data-prompt={key}>
        <div className="rd-heading">
          <h3>
            <label htmlFor={'line-' + key}>
              <Pair text={text} lang={lang} />
            </label>
          </h3>
          <Out className="rd-source" href={url} title={cite}>
            {row.label} ↗
          </Out>
        </div>
        <Pointers {...{ steps, pdf, visit, lang }} />
        {line(key, label, stem[lang === 'en' ? 0 : 1], true)}
        {row.prior.map((old) => (
          <div key={old.key} className="rd-old">
            <label htmlFor={'line-' + old.key}>
              <Pair text={old.text} lang={lang} />
            </label>
            {line(old.key, old.text[lang === 'en' ? 0 : 1], '', true)}
          </div>
        ))}
      </section>
    );
  }
  return (
    <div
      ref={sheet}
      className="rd-writing"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          flush();
        }
      }}
    >
      <section className="rd-skim" aria-labelledby="skim-heading">
        <div className="rd-skim-head">
          <h2 id="skim-heading">
            {english ? 'First pass' : '처음 훑기'} <span>{english ? '5–10 min' : '5~10분'}</span>
          </h2>
          <Out href={sources[0][1] + '#page=1'}>Keshav (2016) §2.1</Out>
        </div>
        <ol>
          {skim.map((s, i) => (
            <li key={s.key}>
              <label title={lang === 'both' ? s.en : undefined}>
                <input
                  type="checkbox"
                  checked={flags[i] === '1'}
                  onChange={() => edit({ skim: checkedAt(b, i) })}
                />
                {english ? s.en : s.ko}
              </label>
            </li>
          ))}
        </ol>
        <p title={lang === 'both' ? fiveCs.en : undefined}>
          <span>5C</span> {english ? fiveCs.en : fiveCs.ko}
        </p>
      </section>
      <section className="rd-open-note">
        <label htmlFor="line-note">
          {lang === 'en' ? 'The central claim' : '저자가 하려는 말'}
        </label>
        {line(
          'note',
          '메모',
          lang === 'en'
            ? 'So far, I think the authors are arguing that…'
            : '여기까지 읽어 보니, 저자들이 말하려는 건…',
        )}
      </section>
      <section className="rd-part" aria-label="논문의 논리">
        <div className="rd-part-heading">
          <h2>논문의 논리</h2>
          <Out href={sources[1][1]}>Griswold ↗</Out>
        </div>
        {rows.slice(0, 4).map(item)}
      </section>
      <section className="rd-part" aria-label="내 생각">
        <div className="rd-part-heading">
          <h2>내 생각</h2>
          <Out href={sources[1][1]}>Griswold ↗</Out>
        </div>
        {rows.slice(4).map(item)}
      </section>
      <section className="rd-part rd-language" aria-label="발췌와 영작">
        <div className="rd-part-heading">
          <h2>발췌와 영작</h2>
          {x && <Out href={x.url}>{x.ref} ↗</Out>}
        </div>
        <label htmlFor="line-excerpts">원문 메모</label>
        {line('excerpts', '원문 메모', '다시 보고 싶은 문장이나 표와 쪽수…')}
        <FrameEditor {...{ b, edit, flush, lang, Line, remember, bank, toast }} paper={x} />
      </section>
    </div>
  );
}

// Render the same React editor in a second window. It shares the parent's state,
// write queue and revision, so a popup never becomes a competing database client.
async function companion() {
  let w;
  if (window.documentPictureInPicture && window.top === window.self) {
    try {
      w = await window.documentPictureInPicture.requestWindow({ width: 458, height: 735 });
    } catch {
      /* An ordinary window is also available in browsers without PiP. */
    }
  }
  if (!w) w = window.open('', '_blank', 'popup,width=458,height=735');
  if (!w) throw Error('window');
  const d = w.document;
  d.title = '논문 옆 노트 · woosu';
  d.documentElement.lang = 'ko';
  document.querySelectorAll('style,link[rel="stylesheet"]').forEach((el) => {
    const copy = el.cloneNode(true);
    if (el.href) copy.href = el.href;
    d.head.append(copy);
  });
  return w;
}

export default function Reader({
  b,
  x,
  lang,
  edit,
  list,
  open,
  flush,
  save,
  status,
  warn,
  pdf,
  paperLink,
  attached,
  connect,
  toast,
  target,
}) {
  const [side, setSide] = useState(null);
  const [viewer, setViewer] = useState('');
  const [jump, setJump] = useState(null),
    [inline, setInline] = useState(false);
  const pair = inline || !!viewer;
  useEffect(() => {
    if (viewer && viewer !== pdf) {
      setViewer(pdf);
      setJump(null);
    }
  }, [pdf, viewer]);
  const [drag, setDrag] = useState(false);
  const holder = useRef(null),
    cursor = useRef(null);
  useEffect(() => {
    const cleanup = () => {
      if (holder.current && !holder.current.closed) holder.current.close();
    };
    window.addEventListener('pagehide', cleanup);
    return () => {
      window.removeEventListener('pagehide', cleanup);
      cleanup();
    };
  }, []);
  useEffect(() => {
    if (!target) return;
    const timer = window.requestAnimationFrame(() => {
      const el = document.getElementById('line-' + frameName(target.frameId, 'quote'));
      el?.closest('article')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(timer);
  }, [target]);
  function dock() {
    flush();
    holder.current?.close();
    holder.current = null;
    setSide(null);
  }
  function modal(name) {
    if (side) dock();
    open(name);
  }
  async function pop() {
    if (side) {
      dock();
      return;
    }
    if (inline) {
      setInline(false);
      return;
    }
    let late = false;
    const fallback = () => {
      late = true;
      if (attached && pdf.startsWith('blob:')) setViewer(pdf);
      else setInline(true);
      toast('이 브라우저에서는 현재 창을 나눠서 쓸 수 있어요.');
    };
    const timer = setTimeout(fallback, 1500);
    try {
      const w = await companion();
      clearTimeout(timer);
      if (late) {
        w.close();
        return;
      }
      if (w.closed) return fallback();
      holder.current = w;
      const opened = Date.now();
      const leave = () => {
        if (holder.current === w) {
          flush();
          setSide(null);
          holder.current = null;
          if (Date.now() - opened < 900) fallback();
        }
      };
      w.addEventListener('pagehide', leave, { once: true });
      setSide(w);
    } catch {
      clearTimeout(timer);
      if (!late) fallback();
    }
  }
  function load(file) {
    if (!file) return;
    if (!(/\.pdf$/i.test(file.name) || file.type === 'application/pdf'))
      return toast('PDF 파일을 선택하세요.');
    const url = connect(file);
    setJump(null);
    setInline(false);
    setViewer(url);
  }
  function visit(p) {
    if (attached && pdf.startsWith('blob:')) {
      setViewer(pdf);
      setJump({ page: p });
    } else window.open(getPDF(pdf, p), '_blank', 'noopener,noreferrer');
  }
  const name = x?.title === b.title ? x.short : b.title;
  const back = 'https://mwoosu.github.io';
  const sync = (
    <button
      onClick={save}
      className={'rd-sync' + (warn ? ' rd-error' : '')}
      title="자동 저장 · Git 커밋 없음"
    >
      <span role="status">{status}</span>
    </button>
  );
  const paper = (
    <header className="rd-paper post-header">
      <div className="rd-meta">
        {b.ref && <time>{b.ref}</time>}
        {paperLink ? (
          <Out href={paperLink}>원문 ↗</Out>
        ) : (
          <button onClick={() => modal('edit')}>원문 링크</button>
        )}
        {attached && pdf.startsWith('blob:') ? (
          <button
            onClick={() => {
              setViewer(viewer ? '' : pdf);
              setInline(false);
            }}
          >
            {viewer ? 'PDF 닫기' : 'PDF 나란히'}
          </button>
        ) : (
          <label className="fileBtn" title="기기에서만 열고 서버로 전송하지 않습니다.">
            내 PDF
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => load(e.target.files[0])}
            />
          </label>
        )}
        <button
          className="rd-bookmark"
          aria-pressed={!!b.bookmark}
          aria-label="책갈피"
          title="책갈피"
          onClick={() => modal('bookmark')}
        >
          <Icon name="mark" size={14} />
        </button>
      </div>
      <h1 title={b.title}>{b.title}</h1>
      {b.bookmark && (
        <button className="rd-savedmark" onClick={() => modal('bookmark')}>
          {b.bookmark}
        </button>
      )}
    </header>
  );
  const writerPane = (
    <ReadingSheet
      {...{ b, x, list, edit, lang, pdf, visit, flush, cursor, toast }}
      bank={() => modal('frames')}
    />
  );
  const floatLabel = side ? '창 합치기' : inline ? '분할 닫기' : '옆에 띄우기';
  const action = (
    <button
      className="rd-float"
      onClick={pop}
      aria-label={floatLabel}
      title={side ? '원래 창으로 돌아가기' : '질문과 답을 작은 창에 띄우기'}
    >
      <Icon name="float" size={18} />
      <span>{floatLabel}</span>
    </button>
  );
  const onlyPDF = pair && !side;
  const toolbar = (
    <div className="rd-toolbar">
      <button className="rd-library" onClick={() => modal('library')} title={name}>
        ← 서재
      </button>
      <button onClick={() => modal('add')} aria-label="논문 추가">
        + 논문
      </button>
      <button onClick={() => modal('frames')}>문장집</button>
      {sync}
      {action}
      <button
        onClick={() => modal('pdf')}
        title="모아보기 및 피드백 PDF"
        aria-label="모아보기 및 피드백 PDF"
      >
        <span className="rd-collect">모아보기 · </span>PDF
      </button>
      <button onClick={() => modal('tools')} title="더보기" aria-label="더보기">
        <Icon name="more" size={17} />
      </button>
    </div>
  );
  return (
    <>
      <SiteHeader home={back} reading />
      <main
        className={'rd-shell' + (onlyPDF ? ' rd-split' : '') + (side ? ' rd-detached' : '')}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setDrag(true);
          }
        }}
        onDragLeave={(e) => {
          if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
            setDrag(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          load(e.dataTransfer.files[0]);
        }}
      >
        {drag && <div className="rd-drop">여기에 PDF를 놓으면 이 창에서만 열려요.</div>}
        {viewer && (
          <Paper
            key={viewer}
            src={viewer}
            jump={jump}
            addFrame={(quote) => {
              edit(appendFrame(b, crypto.randomUUID(), quote));
              toast('원문과 쪽수를 문장집에 담았어요.');
            }}
            addQuote={({ page, text }) => {
              edit({ excerpts: [b.excerpts, page + '쪽 · ' + text].filter(Boolean).join('\n\n') });
              toast('선택한 문장을 원문 메모에 남겼어요.');
            }}
            close={() => {
              setViewer('');
              setInline(false);
            }}
          />
        )}
        {inline && !viewer && (
          <div className="rd-upload">
            <label className="fileBtn">
              <Icon name="pdf" size={26} />
              원문 PDF를 놓거나 선택하세요
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => load(e.target.files[0])}
              />
            </label>
            <small>원문은 기기에서만 열립니다.</small>
            <button onClick={() => setInline(false)}>분할 닫기</button>
          </div>
        )}
        {!side && (
          <div className="rd-room">
            <article className="rd-leaf">
              {toolbar}
              {paper}
              {writerPane}
            </article>
          </div>
        )}
        {side && !viewer && (
          <div className="rd-away">
            {paper}
            <p>작은 창에서 답을 쓰고 있어요. 원문을 열거나 이곳에 PDF를 놓으세요.</p>
            <button className="primary" onClick={dock}>
              이 창에서 이어 쓰기
            </button>
          </div>
        )}
      </main>
      {side &&
        createPortal(
          <div className="woosu rd-room rd-companion" data-lang={lang}>
            <div className="rd-popbar">
              <span title={b.title}>{name}</span>
              {sync}
              {action}
            </div>
            <article className="rd-leaf">{writerPane}</article>
          </div>,
          side.document.body,
        )}
    </>
  );
}

'use client';
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Paper from './Paper.jsx';
import { FrameEditor } from './Frames.jsx';
import { appendFrame, captureTarget, frameName } from './frames.js';
import { isPassage, pasteFrames } from './paste.js';
import { SiteHeader } from '../SiteHeader';
import { checkedAt, fiveCs, journalGroups, resumeTarget, skim, skimFlags } from './questions.js';
import { sources } from './references.js';

const icons = {
  check: 'M5 12l4 4 10-10',
  mark: 'M6 3h12v18l-6-4-6 4z',
  pdf: 'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8m-8 4h6',
  quote: 'M3 6h7v5c0 4-2 6.3-5.5 7.5l-1-2.2C5.6 15.2 6.4 14 6.5 12H3zM14 6h7v5c0 4-2 6.3-5.5 7.5l-1-2.2c2.1-1.1 2.9-2.3 3-4.3H14z',
  controls: 'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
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
      strokeWidth="1.7"
    >
      <path d={icons[name]} />
    </svg>
  );
}
// Ordinary saves should not interrupt the reader or trigger live announcements.
function SaveProgress() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  return slow ? <small className="rd-pending" role="status">저장 중</small> : null;
}

function Out({ href, children, ...props }) {
  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
// Asking for a separate window leaves the notebook in place. Modifier clicks
// and small screens keep the browser's ordinary link behaviour.
function openOriginal(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    return;
  const { availWidth, availHeight, availLeft = 0, availTop = 0 } = window.screen;
  if (availWidth < 1200) return;
  const width = Math.floor(availWidth / 2);
  event.preventDefault();
  window.open(
    event.currentTarget.href,
    '_blank',
    [
      'popup',
      'noopener',
      'noreferrer',
      'width=' + width,
      'height=' + availHeight,
      'left=' + availLeft,
      'top=' + availTop,
    ].join(','),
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

// The initial space is a minimum. Long notes grow without a nested scrollbar.
function Line({
  name,
  label,
  value,
  placeholder,
  starter,
  describedBy,
  write,
  flush,
  remember,
  english = false,
  rows = 3,
}) {
  const ref = useRef(null);
  const [writing, setWriting] = useState(false);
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
  }, [value, placeholder, starter, writing]);
  return (
    <textarea
      id={'line-' + name}
      data-field={name}
      className="rd-line-text"
      ref={ref}
      rows={rows}
      aria-label={label}
      aria-describedby={describedBy}
      value={value || ''}
      placeholder={writing && starter ? starter : placeholder}
      lang={english ? 'en' : undefined}
      spellCheck={english}
      onChange={(e) => write(e.target.value)}
      onFocus={(e) => {
        if (starter) setWriting(true);
        remember(e);
      }}
      onSelect={remember}
      onBlur={(e) => {
        if (starter) setWriting(false);
        remember(e);
        flush();
      }}
    />
  );
}

// A paste in the reading margin is a capture. A paste into a note, search,
// practice, or an existing quotation is always ordinary native editing.
function PasteNotice({ b, edit, capture }) {
  const anchor = useRef(null);
  const [last, setLast] = useState(null);
  useEffect(() => {
    const doc = anchor.current.ownerDocument;
    function receive(e) {
      if (e.defaultPrevented || doc.querySelector('dialog[open]') || e.clipboardData?.files?.length) return;
      const el = e.target;
      const field = el?.dataset?.field;
      const target = !el?.value && field?.match(/^frame\.([a-z0-9-]+)\.quote$/)?.[1];
      if (!target && (el?.isContentEditable || el?.closest?.('input, textarea, select, [contenteditable], [role="textbox"]'))) return;
      if (!target && el !== doc.body && el !== doc.documentElement && !el?.closest?.('.woosu')) return;
      const text = e.clipboardData?.getData('text/plain') || '';
      if (!text.trim() || (target ? text.length > 32000 : !isPassage(text))) return;
      const result = pasteFrames(b, text, { target, draft: capture?.draft });
      e.preventDefault();
      if (!result) {
        setLast({ message: '이미 담은 문장이에요.' });
        return;
      }
      const { patch, count } = result;
      const undo = {
        frames: b.frames, phrase: b.phrase, meaning: b.meaning,
        draft: b.draft, snapshot: b.snapshot, focus: b.focus || '',
      };
      edit(patch);
      setLast({ message: count + '문장 담았어요.', frames: patch.frames, undo });
      if (target) el.blur();
    }
    doc.addEventListener('paste', receive);
    return () => doc.removeEventListener('paste', receive);
  }, [b, edit, capture]);
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => setLast(null), 7000);
    return () => clearTimeout(timer);
  }, [last]);
  return (
    <div ref={anchor} className="rd-pasted" role="status">
      {last && (
        <div className="notice">
          {last.message}
          {last.undo && b.frames === last.frames && (
            <button type="button" onClick={() => {
              edit({ ...last.undo, focus: b.focus?.startsWith('frame.') ? last.undo.focus : b.focus });
              setLast(null);
            }}>되돌리기</button>
          )}
        </div>
      )}
    </div>
  );
}

function ReadingSheet({ b, edit, lang, list, flush, cursorRef, toast, capture, review }) {
  const sheet = useRef(null);
  const resume = resumeTarget(b);
  // Keep older fields mounted even while the reader clears and rewrites one.
  const [groups] = useState(() => journalGroups(list, b.answers));
  // A question label already focuses its shared editor. Keep the cue local
  // to that gesture, separate from the note, saved cursor and write queue.
  const [prompt, setPrompt] = useState(null);
  const flags = skimFlags(b.skim);
  const english = lang === 'en';
  function remember(e) {
    const el = e.currentTarget;
    cursorRef.current = { name: el.dataset.field, start: el.selectionStart, end: el.selectionEnd };
  }
  // A saved edit is a place to return to, not a signal to skip the first pass.
  // Only a live cursor follows the reader between the main and floating windows.
  useLayoutEffect(() => {
    const doc = sheet.current.ownerDocument;
    const w = doc.defaultView;
    const pos = cursorRef.current;
    if (!pos) {
      w.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const el = doc.getElementById('line-' + pos.name);
    if (!el) return;
    const frame = w.requestAnimationFrame(() => {
      el.setSelectionRange(pos.start, pos.end);
      const rect = el.getBoundingClientRect();
      if (rect.top < 48 || rect.top > w.innerHeight - 64) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
    return () => w.cancelAnimationFrame(frame);
  }, [cursorRef]);
  function resumeWriting() {
    const el = sheet.current.ownerDocument.getElementById('line-' + resume.name);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function line(name, label, placeholder, answer = false, rows = 1, group) {
    const value = answer ? b.answers?.[name] : b[name];
    const cue = prompt?.parent === name && !value ? prompt : null;
    const starter = cue?.stem ?? group?.stem[english ? 0 : 1];
    const write = (text) => {
      const patch = answer ? { answers: { ...b.answers, [name]: text } } : { [name]: text };
      edit({ ...patch, focus: name });
    };
    return (
      <Line
        {...{ name, label, value, placeholder, starter, write, flush, remember, rows }}
        describedBy={cue ? 'prompt-' + cue.key : undefined}
      />
    );
  }
  function item(row) {
    const { key, text, url, cite, number, hasAnswer, parent } = row;
    const label = text[lang === 'en' ? 0 : 1];
    return (
      <section className="rd-question" key={key} data-prompt={key}>
        <div className="rd-heading">
          <h3>
            <label
              id={'prompt-' + key}
              htmlFor={'line-' + (hasAnswer ? key : parent)}
              onClick={(e) => {
                if (hasAnswer || b.answers?.[parent]) return;
                const inEnglish = english || e.target.lang === 'en';
                setPrompt({ key, parent, stem: row.stem[inEnglish ? 0 : 1] });
              }}
            >
              <Pair text={text} lang={lang} />
            </label>
          </h3>
          <Out className="rd-source" href={url} title={cite} aria-label={cite}>
            [{number}]
          </Out>
        </div>
        {hasAnswer && line(key, label, '', true)}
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
  const guide = (
    <section id="reading-guide" className="rd-skim" aria-labelledby="skim-heading">
      <div className="rd-overview">
        <div>
          <div className="rd-skim-head">
            <h2 id="skim-heading">
              {english ? 'First pass' : '처음 훑기'}{' '}
              <span className="rd-pace">{english ? '5–10 min' : '5–10분'}</span>
            </h2>
            <Out href={sources[0][1] + '#page=1'}>Keshav §2.1</Out>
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
        </div>
        <div>
          <div className="rd-skim-head">
            <h2>5C</h2>
          </div>
          <table aria-label={english ? 'Keshav’s five Cs' : 'Keshav의 5C'}>
            <tbody>
              {fiveCs.map((c) => (
                <tr key={c.term}>
                  <th scope="row" lang="en">
                    {c.term}
                  </th>
                  <td title={lang === 'both' ? c.en : undefined}>{english ? c.en : c.ko}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="rd-purpose">
        {english
          ? 'If I could learn just one thing from this paper, what would it be? Start where the answer is most likely to be.'
          : '이 논문에서 한 가지만 알아낸다면 무엇일까? 답이 있을 법한 대목부터 읽는다.'}
      </p>
    </section>
  );
  return (
    <div
      ref={sheet}
      className="rd-writing"
      data-capturing={capture ? true : undefined}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          flush();
        }
      }}
    >
      <PasteNotice b={b} edit={edit} capture={capture} />
      {guide}
      <div className="rd-spread">
        <section className="rd-open-note" aria-labelledby="note-heading">
          <div className="rd-part-heading">
            <h2 id="note-heading">
              <label htmlFor="line-note">{english ? 'Reading notes' : '읽으며 든 생각'}</label>
            </h2>
            {resume && (
              <button type="button" onClick={resumeWriting}>
                {english ? 'Resume writing' : '마지막 메모로'}
              </button>
            )}
          </div>
          {line(
            'note',
            english ? 'Reading notes' : '읽으며 든 생각',
            english ? 'A question, a surprising connection, or a point that made me pause…' : '궁금한 점, 뜻밖의 연결, 읽다가 멈춘 대목…',
            false,
            2,
          )}
          <div className="rd-thread">
            <label htmlFor="line-bookmark">
              <Icon name="mark" size={15} />
              {english ? 'Resume' : '이어서'}
            </label>
            <Line
              name="bookmark"
              label={english ? 'Resume here' : '다음에 이어 볼 곳'}
              value={b.bookmark}
              flush={flush}
              remember={remember}
              rows={1}
              write={(text) => edit({ bookmark: text })}
              placeholder={
                english ? 'A page or a question to return to' : '다음에 볼 쪽이나 남은 질문'
              }
            />
          </div>
        </section>
        <section
          className="rd-margin"
          aria-label={english ? 'Reading questions' : '읽으며 생각할 질문'}
          onBlur={() => setPrompt(null)}
          onChange={() => setPrompt(null)}
        >
          {groups.map((group) => (
            <section className="rd-part" key={group.key} aria-labelledby={'part-' + group.key}>
              <div className="rd-part-heading">
                <h2 id={'part-' + group.key}>
                  <label htmlFor={'line-' + group.key}>
                    {english ? group.englishLabel : group.label}
                  </label>
                </h2>
                <span className="rd-where" title={lang === 'both' ? group.where[0] : undefined}>
                  {group.where[english ? 0 : 1]}
                </span>
              </div>
              {group.prompts.map(item)}
              {line(
                group.key,
                english ? group.englishLabel : group.label,
                group.hint[english ? 0 : 1],
                true,
                2,
                group,
              )}
            </section>
          ))}
        </section>
        <section
          className="rd-part rd-language"
          aria-label={english ? 'Excerpts and writing' : '발췌와 영작'}
        >
          <h2>
            <label htmlFor="line-excerpts">{english ? 'Excerpts' : '원문 메모'}</label>
          </h2>
          {line(
            'excerpts',
            english ? 'Excerpts' : '원문 메모',
            english ? 'A passage and its page number' : '나중에 다시 볼 대목과 쪽수',
            false,
            2,
          )}
          <FrameEditor
            {...{ b, edit, flush, lang, Line, remember, toast }}
            pending={capture?.draft}
          />
        </section>
      </div>
      <footer className="rd-finish">
        <span>
          {english
            ? 'How much of my original question can I now answer in my own words?'
            : '처음 던진 질문에 내 말로 어디까지 답할 수 있을까?'}
        </span>
        <div className="rd-end-actions">
          {review && (
            <button type="button" onClick={review} aria-haspopup="dialog">
              {english ? 'Review notes' : '노트 보기'}
            </button>
          )}
          <button
            type="button"
            aria-pressed={b.done}
            title={b.done ? (english ? 'Mark as unread' : '읽음 표시 해제') : undefined}
            onClick={() => edit({ done: !b.done })}
          >
            {b.done && <Icon name="check" size={14} />}
            {b.done ? (english ? 'Read' : '읽음') : (english ? 'Mark as read' : '읽음으로 표시')}
          </button>
        </div>
      </footer>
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
  d.title = 'woosu';
  d.documentElement.lang = 'ko';
  document.querySelectorAll('style,link[rel="stylesheet"],link[rel="icon"]').forEach((el) => {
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
  pending,
  warn,
  hasNotes,
  pdf,
  paperLink,
  positionKey,
  attached,
  connect,
  toast,
  target,
  toolsRef,
}) {
  const [side, setSide] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [inline, setInline] = useState(false);
  const viewer = viewerOpen ? pdf : '';
  const pair = inline || !!viewer;
  const [drag, setDrag] = useState(false);
  const paperTitle = useRef(null);
  const [pastTitle, setPastTitle] = useState(false);
  useEffect(() => {
    if (side || !paperTitle.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setPastTitle(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { rootMargin: '-46px 0px 0px' },
    );
    observer.observe(paperTitle.current);
    return () => observer.disconnect();
  }, [side]);
  const holder = useRef(null),
    cursorRef = useRef(null);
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
  const [capture, setCapture] = useState(null);
  const quoteId = capture?.field;
  useLayoutEffect(() => {
    if (!quoteId) return;
    const el = document.getElementById('line-' + quoteId);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [quoteId]);
  // A saved excerpt must not reappear as a pending draft if it is deleted.
  if (capture?.draft && b.frames?.some((f) => f.id === capture.draft.id)) {
    setCapture({ ...capture, draft: null });
  }
  function capturePhrase() {
    const target = captureTarget(b, crypto.randomUUID());
    const active = document.activeElement;
    const position = active?.matches('textarea[data-field]') ? active : null;
    const field = position?.dataset.field;
    setCapture({
      ...target,
      previous: field && field !== 'bookmark' ? field : b.focus || '',
      scroll: window.scrollY,
      position,
    });
  }
  function returnToNotes() {
    setCapture(null);
    if (capture.position?.isConnected) {
      capture.position.focus({ preventScroll: true });
    } else {
      document.activeElement?.blur();
    }
    // Returning from an excerpt should preserve the previous reading position on reload.
    if (
      !capture.previous.startsWith('frame.') &&
      capture.previous !== 'draft' &&
      b.focus?.startsWith('frame.')
    ) {
      edit({ focus: capture.previous });
    }
    flush();
    window.scrollTo({ top: capture.scroll, behavior: 'instant' });
  }
  function dock() {
    flush();
    holder.current?.close();
    holder.current = null;
    setSide(null);
  }
  function modal(name) {
    setCapture(null);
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
      if (attached && pdf.startsWith('blob:')) setViewerOpen(true);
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
    connect(file);
    setInline(false);
    setViewerOpen(true);
  }
  useImperativeHandle(toolsRef, () => ({
    pop,
    load,
    reusePdf() {
      setInline(false);
      setViewerOpen(true);
    },
    capturePhrase,
  }));
  const name = x?.title === b.title ? x.short : b.title;
  const back = 'https://woosu.dev';
  const sync = warn ? (
    <button className="rd-error" onClick={save} aria-label="저장 실패, 다시 저장">
      다시 저장
    </button>
  ) : pending ? <SaveProgress /> : null;
  const paper = (
    <header className="rd-paper post-header">
      <div className="rd-meta">
        {b.ref && <time>{b.ref}</time>}
        {paperLink && !viewer && (
          <Out href={paperLink} onClick={openOriginal} title="원문을 별도 창으로 열기">
            원문 새 창
          </Out>
        )}
      </div>
      <h1 ref={paperTitle} title={b.title}>
        {b.title}
      </h1>
    </header>
  );
  const writerPane = (
    <ReadingSheet
      {...{ b, list, edit, lang, flush, cursorRef, toast, capture }}
      review={hasNotes && !side ? () => modal('pdf') : undefined}
    />
  );
  const floatLabel = side ? '창 합치기' : '분할 닫기';
  const action = (
    <button
      className="rd-float"
      onClick={pop}
      aria-label={floatLabel}
      title={side ? '원래 창으로 돌아가기' : '분할 닫기'}
    >
      <span>{floatLabel}</span>
    </button>
  );
  const onlyPDF = pair && !side;
  const toolbar = (
    <div className="rd-toolbar" role="group" aria-label="논문 읽기">
      <button className="rd-library" aria-haspopup="dialog" onClick={() => modal('library')} title={name}>
        서재
      </button>
      <button aria-haspopup="dialog" onClick={() => modal('frames')}>문장 모음</button>
      {pastTitle && (
        <button
          className="rd-context"
          title={b.title}
          onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
        >
          {name}
        </button>
      )}
      <div className="rd-controls">
        {sync}
        {inline ? action : capture ? (
          <button className="rd-return" onClick={returnToNotes} title="읽던 곳으로 (Esc)">
            읽던 곳으로
          </button>
        ) : (
          <button
            className="rd-icon"
            onMouseDown={(e) => e.preventDefault()}
            onClick={capturePhrase}
            aria-label="원문 문장 적기"
            data-hint="빈 곳에 붙여넣기 · ⌘V 또는 Ctrl+V"
          >
            <Icon name="quote" size={19} />
          </button>
        )}
        <button
          className="rd-icon"
          onClick={() => modal('tools')}
          aria-label="노트 도구"
          aria-haspopup="dialog"
        >
          <Icon name="controls" size={19} />
        </button>
      </div>
    </div>
  );
  return (
    <>
      <SiteHeader home={back} reading />
      <main
        className={'rd-shell' + (onlyPDF ? ' rd-split' : '') + (side ? ' rd-detached' : '')}
        onKeyDown={(e) => {
          if (capture && e.key === 'Escape' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            returnToNotes();
          }
        }}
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
            positionKey={positionKey}
            addFrame={(quote) => {
              edit(appendFrame(b, crypto.randomUUID(), quote));
              toast('원문과 쪽수를 담았어요.');
            }}
            addQuote={({ page, text }) => {
              edit({ excerpts: [b.excerpts, page + '쪽 · ' + text].filter(Boolean).join('\n\n') });
              toast('선택한 문장을 원문 메모에 남겼어요.');
            }}
            close={() => {
              setViewerOpen(false);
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
            <p>노트를 작은 창에 띄웠어요. 이곳에 PDF를 놓아도 돼요.</p>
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

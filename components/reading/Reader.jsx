'use client';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Paper from './Paper.jsx';
import { SiteHeader } from '../SiteHeader';
import { activeKey, checkedAt, flatten, skim } from './questions.js';
import { writing } from './references.js';

const icons = {
  corner: 'M5 19 19 5M7 5h12v12',
  down: 'M6 9l6 6 6-6',
  float: 'M4 17H2V4h19v5M10 12h12v9H10zM5 7l4 4M5 11h4V7',
  note: 'M4 20l1-5L16 4a2 2 0 0 1 4 4L9 19zM14 6l4 4M12 20h8',
  mark: 'M6 3h12v18l-6-4-6 4z',
  more: 'M5 12h.2M12 12h.2M19 12h.2',
  close: 'M6 6l12 12M6 18 18 6',
  pdf: 'M4 3h10l6 6v12H4zM14 3v6h6M8 13h8M8 17h5',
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

const tabs = [
  ['note', '메모'],
  ['excerpts', '발췌'],
  ['draft', '영작'],
  ['summary', '모아보기'],
];
const getPDF = (pdf, p) => pdf.split('#')[0] + '#page=' + p;
const visibleName = (k) => (['phrase', 'meaning', 'snapshot'].includes(k) ? 'draft' : k);

function Thought({ q, go, lang, short = false }) {
  return (
    <div className="rd-thought">
      <button onClick={() => go(q.key)} title="이 질문에 메모하기">
        {short && <span className="rd-key">{q.label}</span>}
        <span className="rd-pair">
          <Pair text={q.text} lang={lang} />
        </span>
      </button>
      {!short && (
        <Out href={q.url} className="rd-cite">
          {q.cite} ↗
        </Out>
      )}
    </div>
  );
}

// The question index is independent of the open note. Browsing or dismissing
// it never changes the current location, the paper's status or its content.
function QuestionIndex({ list, go, lang, close }) {
  const [topic, setTopic] = useState('');
  const selected = list.find((row) => row.key === topic);
  const options = selected ? [selected, ...selected.children] : list;
  return (
    <section className="rd-index" id="question-index" aria-label="질문 모음">
      <div className="rd-index-tabs">
        <button aria-pressed={!topic} onClick={() => setTopic('')}>
          기본 질문
        </button>
        {list
          .filter((q) => q.children.length)
          .map((q) => (
            <button key={q.key} aria-pressed={q.key === topic} onClick={() => setTopic(q.key)}>
              {q.label}
            </button>
          ))}
        <button aria-label="질문 모음 닫기" onClick={close}>
          <Icon name="close" size={15} />
        </button>
      </div>
      {options.map((q) => (
        <Thought key={q.key} {...{ q, go, lang }} />
      ))}
    </section>
  );
}

function Summary({ sections, go }) {
  return (
    <section className="rd-summary" aria-label="모아보기">
      {!sections.length && <p>여기에 메모와 발췌, 영작이 함께 모여요.</p>}
      {sections.map((s) => (
        <article key={s.key}>
          <h2>
            <button
              onClick={() => go(visibleName(s.key))}
              title="이 글 수정하기"
              aria-label={s.name + ' 수정'}
            >
              {s.name}
              <Icon name="note" size={13} />
            </button>
          </h2>
          <p>{s.body}</p>
        </article>
      ))}
    </section>
  );
}

function DraftHelp({ b, x, edit, lang }) {
  return (
    <div className="compose">
      {x && !b.phrase && (
        <details>
          <summary>영문 예시와 쓰임</summary>
          <p>{x.phrase}</p>
          <p>{x.meaning}</p>
          {x.example.map(([en, ko]) => (
            <p key={en}>
              {en}
              <br />
              {lang !== 'en' && ko}
            </p>
          ))}
          <small>영작 연습을 위해 만든 예문입니다.</small>
        </details>
      )}
      <details>
        <summary>직접 고른 표현</summary>
        <label>
          원문 표현
          <textarea rows="2" value={b.phrase} onChange={(e) => edit({ phrase: e.target.value })} />
        </label>
        <label>
          뜻과 쓰임
          <input value={b.meaning} onChange={(e) => edit({ meaning: e.target.value })} />
        </label>
      </details>
      <details>
        <summary>영문을 다듬을 때</summary>
        {writing.map((q) => (
          <p key={q.key}>
            <Pair text={q.text} lang={lang} /> <Out href={q.url}>{q.by} 응용</Out>
          </p>
        ))}
        {b.snapshot && <p className="pre">{b.snapshot}</p>}
        {b.draft && <button onClick={() => edit({ snapshot: b.draft })}>수정 전 문장 남기기</button>}
      </details>
    </div>
  );
}

function Editor({
  b,
  x,
  list,
  go,
  edit,
  lang,
  focus,
  group,
  q,
  sections,
  pdf,
  visit,
  flush,
  writer,
  remember,
}) {
  const [browse, setBrowse] = useState(false);
  const trigger = useRef(null);
  const isDraft = focus === 'draft';
  const value = q ? b.answers?.[focus] || '' : b[focus] || '';
  const hint = q
    ? lang === 'en'
      ? 'A thought, a doubt, or a line to revisit…'
      : '생각이나 아직 풀리지 않은 의문을 남겨 보세요.'
    : isDraft
      ? 'Write a sentence in your own words…'
      : focus === 'excerpts'
        ? '기억해 두고 싶은 구절과 쪽수…'
        : lang === 'en'
          ? 'A thought worth keeping…'
          : '읽다가 떠오른 생각을 적어 두세요.';
  function dismiss() {
    setBrowse(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(key) {
    setBrowse(false);
    if (key !== focus) go(key);
    else writer.current?.focus({ preventScroll: true });
  }
  function keyDown(e) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape' && browse) {
      e.preventDefault();
      dismiss();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      flush();
    }
  }
  return (
    <div className="rd-writing" onKeyDown={keyDown}>
      <nav className="rd-tabs" aria-label="읽기와 쓰기">
        {tabs.map(([key, name]) => (
          <button key={key} aria-pressed={focus === key} onClick={() => choose(key)}>
            {name}
          </button>
        ))}
        <button
          ref={trigger}
          className="rd-question-toggle"
          aria-expanded={browse}
          aria-pressed={!!q}
          aria-controls={browse ? 'question-index' : undefined}
          onClick={() => setBrowse((v) => !v)}
        >
          질문 모음 <Icon name="down" size={13} />
        </button>
      </nav>
      {browse && <QuestionIndex {...{ list, lang }} go={choose} close={dismiss} />}
      {focus === 'summary' ? (
        <Summary sections={sections} go={choose} />
      ) : (
        <>
          {q && (
            <section className="rd-question">
              <div className="rd-line">
                <span>
                  {q.parent ? group.label + ' · ' : ''}
                  {q.label}
                </span>
                <Out href={q.url} className="rd-cite">
                  {q.cite} ↗
                </Out>
              </div>
              <h2 className="rd-pair" id="current-question">
                <Pair text={q.text} lang={lang} />
              </h2>
              {focus === 'skim' && (
                <div className="rd-checks">
                  {skim.map((s, i) => (
                    <label key={s.place} title={s.text[0] + ' · Keshav ' + s.ref}>
                      <input
                        type="checkbox"
                        checked={b.skim?.[i] === '1'}
                        onChange={() => edit({ skim: checkedAt(b, i) })}
                      />
                      <span>{s.place}</span>
                      <small>{s.text[lang === 'en' ? 0 : 1]}</small>
                    </label>
                  ))}
                </div>
              )}
              {q.page && (
                <div className="rd-pages">
                  {[q.page, q.extra].filter(Boolean).map((p) =>
                    pdf ? (
                      <button key={p} onClick={() => visit(p)}>
                        원문 {p}쪽 ↗
                      </button>
                    ) : (
                      <span key={p}>학습본 {p}쪽</span>
                    ),
                  )}
                </div>
              )}
            </section>
          )}
          {isDraft && x && !b.phrase && (
            <details className="rd-example">
              <summary>이 논문으로 영작 연습하기</summary>
              <p className="rd-pair">
                <Pair text={x.action} lang={lang} />
              </p>
              <Out href={x.url}>{x.ref} 응용 ↗</Out>
            </details>
          )}
          {isDraft && b.phrase && <blockquote>{b.phrase}</blockquote>}
          <textarea
            className="rd-essay"
            key={focus}
            ref={writer}
            aria-labelledby={q ? 'current-question' : undefined}
            aria-label={q ? undefined : tabs.find((t) => t[0] === focus)?.[1]}
            placeholder={hint}
            rows={5}
            value={value}
            spellCheck={isDraft}
            onSelect={remember}
            onBlur={(e) => {
              remember(e);
              flush();
            }}
            onChange={(e) =>
              edit(
                q ? { answers: { ...b.answers, [focus]: e.target.value } } : { [focus]: e.target.value },
              )
            }
          />
          {focus === 'note' && !browse && (
            <section className="rd-aside" aria-label="생각해 볼 질문">
              {list.slice(1).map((item) => (
                <Thought q={item} key={item.key} go={choose} lang={lang} short />
              ))}
              <button className="rd-skim" onClick={() => choose('skim')}>
                처음 훑어볼 때
              </button>
            </section>
          )}
          {group?.children.length > 0 && !browse && (
            <details className="rd-related">
              <summary>더 생각해 볼 질문</summary>
              {[group, ...group.children]
                .filter((item) => item !== q)
                .map((item) => (
                  <Thought q={item} key={item.key} go={choose} lang={lang} />
                ))}
            </details>
          )}
          {isDraft && <DraftHelp {...{ b, x, edit, lang }} />}
        </>
      )}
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
  sections,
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
  const writer = useRef(null),
    positions = useRef({}),
    holder = useRef(null);
  const focus = activeKey(b, list);
  const q = flatten(list).find((item) => item.key === focus);
  const group = list.find((g) => g.key === (q?.parent || focus));
  const go = (key) => {
    const target = flatten(list).find((item) => item.key === key);
    edit({ focus: key, stage: target?.parent || target?.key || '', prompt: target?.parent ? key : '' });
  };
  function remember(e) {
    const t = e.currentTarget;
    positions.current[focus] = [t.selectionStart, t.selectionEnd, t.scrollTop];
  }
  useEffect(() => {
    const el = writer.current;
    const w = el?.ownerDocument.defaultView || side || window;
    if (side) w.scrollTo(0, 0);
    else if (!viewer || w.innerWidth >= 880) {
      const tabs = document.querySelector('.rd-tabs');
      if (
        tabs?.getBoundingClientRect().bottom > w.innerHeight * 0.62 ||
        tabs?.getBoundingClientRect().top < 0
      )
        tabs.scrollIntoView({ block: 'start' });
    }
    if (!el) return;
    const [a, z, scroll] = positions.current[focus] || [el.value.length, el.value.length, null];
    if (w.matchMedia('(pointer:fine)').matches || side) el.focus({ preventScroll: true });
    el.setSelectionRange(a, z);
    el.scrollTop = scroll ?? el.scrollHeight;
  }, [focus, side, !!viewer]);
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
            <input type="file" accept=".pdf,application/pdf" onChange={(e) => load(e.target.files[0])} />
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
    <Editor
      key={focus}
      {...{
        b,
        x,
        list,
        go,
        edit,
        lang,
        focus,
        group,
        q,
        sections,
        pdf,
        visit,
        flush,
        writer,
        remember,
      }}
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
      {sync}
      {action}
      <button onClick={() => modal('pdf')} title="피드백 PDF" aria-label="피드백 PDF">
        PDF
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
              <input type="file" accept="application/pdf" onChange={(e) => load(e.target.files[0])} />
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

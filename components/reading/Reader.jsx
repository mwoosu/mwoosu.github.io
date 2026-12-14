'use client';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Paper from './Paper.jsx';
import { SiteHeader } from '../SiteHeader';
import { activeKey, checkedAt, flatten, hasGroup, hasText, skim } from './questions.js';
import { writing } from './references.js';

const icons = {
  next: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  corner: 'M5 19 19 5M7 5h12v12',
  down: 'M6 9l6 6 6-6',
  float: 'M4 17H2V4h19v5M10 12h12v9H10zM5 7l4 4M5 11h4V7',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  note: 'M4 20l1-5L16 4a2 2 0 0 1 4 4L9 19zM14 6l4 4M12 20h8',
  text: 'M4 6h16M4 12h11M4 18h14',
  plus: 'M12 4v16M4 12h16',
  check: 'M5 12l5 5L20 6',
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
  ['note', '자유 메모', 'note'],
  ['excerpts', '원문 메모', 'book'],
  ['draft', '영작', 'text'],
  ['summary', '모아보기', 'check'],
];
const mini = ['훑기', '해법', '근거', '적용'];
const stepLabels = ['처음 훑기', '문제와 해법', '근거와 한계', '내 연구에 적용'];
const getPDF = (pdf, p) => pdf.split('#')[0] + '#page=' + p;
const visibleName = (k) => (['phrase', 'meaning', 'snapshot'].includes(k) ? 'draft' : k);
function PaperMap({ list, b, focus, go, group }) {
  return (
    <nav className="rd-map" aria-label="읽기와 쓰기">
      <div className="rd-steps">
        {list.map((q, i) => {
          const marked = hasGroup(b, q),
            current = q.key === group?.key;
          return (
            <button
              key={q.key}
              aria-pressed={current}
              aria-label={stepLabels[i] + (marked ? ' · 답변 있음' : '')}
              onClick={() => go(q.key)}
            >
              <span className={'rd-number' + (marked ? ' ink' : '')}>
                {marked ? <Icon name="check" size={14} /> : i === 0 ? '○' : '0' + i}
              </span>
              <span className="wideLabel">{stepLabels[i]}</span>
              <span className="miniLabel">{mini[i]}</span>
            </button>
          );
        })}
      </div>
      <div className="rd-extras">
        {tabs.map(([key, name, icon]) => (
          <button key={key} aria-pressed={key === focus} onClick={() => go(key)}>
            <Icon name={icon} />
            {name}
            {b[key]?.trim() && <span className="rd-dot" />}
          </button>
        ))}
      </div>
    </nav>
  );
}
function Cue({ q, b, go, lang }) {
  return (
    <button className="rd-cue" onClick={() => go(q.key)}>
      <span>
        {hasText(b, q) && <Icon name="check" size={12} />} {q.label}
      </span>
      <span>{q.text[lang === 'en' ? 0 : 1]}</span>
      <Icon name="next" size={14} />
    </button>
  );
}
function Prompts({ question, group, go, b, lang }) {
  if (!group || !group.children.length) return null;
  const items = group.children.filter((q) => q.key !== question.key);
  return (
    <details className="rd-more">
      <summary>
        더 생각해 볼 질문 <Icon name="down" size={14} />
      </summary>
      {items.map((q) => (
        <Cue key={q.key} q={q} b={b} go={go} lang={lang} />
      ))}
    </details>
  );
}
function Summary({ sections, go, b, edit, modal }) {
  return (
    <section className="rd-summary">
      <div className="rd-line">
        <span className="rd-tag">{b.done ? '읽기 완료' : '모아보기'}</span>
        <button onClick={() => modal('pdf')}>
          <Icon name="pdf" /> 피드백 PDF
        </button>
      </div>
      <h2>이 논문에서 남긴 생각</h2>
      {sections.length === 0 && <p>기억할 만한 생각이 생기면 질문 아래에 적어 보세요.</p>}
      {sections.map((s) => (
        <button key={s.key} onClick={() => go(visibleName(s.key))}>
          <strong>
            {s.name}
            <Icon name="note" size={13} />
          </strong>
          <span>{s.body}</span>
        </button>
      ))}
      <div className="rd-line rd-foot">
        <button onClick={() => go('skim')}>
          <Icon name="back" />
          처음 훑기
        </button>
        <button
          className="primary"
          onClick={() => (b.done ? go('approach') : edit({ done: true, focus: 'summary' }))}
        >
          {b.done ? '이어서 읽기' : '읽기 마치기'} <Icon name="check" />
        </button>
      </div>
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
  modal,
  pdf,
  visit,
  flush,
  writer,
  remember,
}) {
  const idx = list.indexOf(group),
    isChild = !!q?.parent;
  const previous = isChild ? group : list[idx - 1],
    next = isChild ? group : list[idx + 1];
  const isDraft = focus === 'draft';
  const title =
    q?.text ||
    (isDraft
      ? x && !b.phrase
        ? x.action
        : ['How would I use this expression in my paper?', '이 표현을 내 논문에 어떻게 써 볼까?']
      : focus === 'note'
        ? ['What’s on my mind?', '지금 떠오른 생각은?']
        : ['Which passage do I want to keep?', '다시 보고 싶은 문장은?']);
  const value = q ? b.answers?.[focus] || '' : b[focus] || '';
  const hint =
    q?.start?.[lang === 'en' ? 0 : 1] ||
    (isDraft
      ? 'Write a sentence in your own words…'
      : focus === 'excerpts'
        ? '원문과 페이지, 표 번호를 함께 남겨 보세요.'
        : lang === 'en'
          ? 'Start with one thought…'
          : '떠오른 생각부터 한 문장으로 써 보세요.');
  const prior = previous && b.answers?.[previous.key]?.trim();
  const proceed = () => go(q && next ? next.key : 'summary');
  const wideKey =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
  function handleKey(e) {
    if (e.nativeEvent.isComposing || e.keyCode === 229 || !(e.metaKey || e.ctrlKey)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey && previous) go(previous.key);
      else proceed();
    }
    if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      flush();
    }
  }
  if (focus === 'summary')
    return <Summary sections={sections} go={go} b={b} edit={edit} modal={modal} />;
  return (
    <section className="rd-editor">
      <div className="rd-line rd-top">
        {isChild ? (
          <button className="rd-return" onClick={() => go(group.key)}>
            <Icon name="back" />
            {stepLabels[idx]}
          </button>
        ) : (
          <span className="rd-tag">
            {q
              ? idx
                ? '0' + idx + '  /  03   ' + stepLabels[idx]
                : '처음 훑기'
              : tabs.find((t) => t[0] === focus)?.[1]}
          </span>
        )}
        {q ? (
          <Out className="rd-source" href={q.url}>
            {q.cite}
            <Icon name="corner" size={12} />
          </Out>
        ) : (
          isDraft &&
          x && (
            <Out className="rd-source" href={x.url}>
              {x.ref} · 응용
            </Out>
          )
        )}
      </div>
      <h2 id="current-question" aria-live="polite">
        <Pair text={title} lang={lang} />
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
      {prior && (
        <details className="rd-prior">
          <summary>
            {isChild ? '내 첫 답' : '앞에서 쓴 답'} <span>{prior}</span>
          </summary>
          <p>{prior}</p>
        </details>
      )}
      {isDraft && (b.phrase || b.answers?.transfer) && (
        <p className="rd-prior">{b.phrase || b.answers.transfer}</p>
      )}
      {!!q?.page && (
        <div className="rd-pages">
          {[q.page, q.extra].filter(Boolean).map((p) =>
            pdf ? (
              <button key={p} onClick={() => visit(p)}>
                원문 {p}쪽 <Icon name="corner" size={13} />
              </button>
            ) : (
              <span key={p}>학습본 {p}쪽</span>
            ),
          )}
        </div>
      )}
      <div className="rd-write">
        <textarea
          aria-labelledby="current-question"
          key={focus}
          ref={writer}
          placeholder={hint}
          rows={5}
          value={value}
          spellCheck={isDraft}
          onKeyDown={handleKey}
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
      </div>
      <div className="rd-line rd-foot">
        {isChild ? (
          <span className="rd-tag">{q.label}</span>
        ) : previous && q ? (
          <button title={wideKey + ' Shift Enter'} onClick={() => go(previous.key)}>
            <Icon name="back" />
            이전
          </button>
        ) : q ? (
          <button onClick={() => go('summary')}>여기서 마치기</button>
        ) : (
          <button onClick={() => go('approach')}>질문으로</button>
        )}
        <button className="primary" onClick={proceed} title={wideKey + ' Enter'}>
          {isChild ? '핵심 질문으로' : !next || !q ? '모아보기' : idx === 0 ? '첫 질문' : '다음 질문'}
          <Icon name={isChild ? 'back' : 'next'} />
          <kbd aria-hidden="true">{wideKey} ↵</kbd>
        </button>
      </div>
      {q && <Prompts group={group} question={q} go={go} b={b} lang={lang} />}
      {isDraft && <DraftHelp {...{ b, x, edit, lang }} />}
    </section>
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
  const go = (next) => {
    const target = flatten(list).find((a) => a.key === next);
    const stage = target?.parent || target?.key || b.stage;
    edit({ focus: next, stage, prompt: target?.parent ? next : '', done: next === 'summary' && b.done });
  };
  function remember(e) {
    const t = e.currentTarget;
    positions.current[focus] = [t.selectionStart, t.selectionEnd, t.scrollTop];
  }
  useEffect(() => {
    const el = writer.current;
    const w = el?.ownerDocument.defaultView || side || window;
    if (!viewer || w.innerWidth >= 880 || side) w.scrollTo(0, 0);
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
    <section className="rd-paper">
      <div className="rd-line">
        <button
          className="rd-library"
          aria-label={'서재 열기 · ' + name}
          onClick={() => modal('library')}
          title={b.title}
        >
          <Icon name="book" size={18} />
          <span>{name}</span>
          <Icon name="down" size={14} />
        </button>
        <button onClick={() => modal('add')} title="논문 추가" aria-label="논문 추가">
          <Icon name="plus" size={19} />
        </button>
      </div>
      <h1 lang="en">{b.title}</h1>
      {b.ref && <p>{b.ref}</p>}
      <div className="rd-sourceRow">
        {paperLink ? (
          <Out href={paperLink}>
            원문 열기
            <Icon name="corner" size={14} />
          </Out>
        ) : (
          <button onClick={() => modal('edit')}>원문 링크</button>
        )}
        {attached && pdf.startsWith('blob:') ? (
          <button
            className="rd-beside"
            onClick={() => {
              setViewer(viewer ? '' : pdf);
              setInline(false);
            }}
          >
            {viewer ? 'PDF 닫기' : 'PDF 나란히'}
          </button>
        ) : (
          <label className="fileBtn" title="기기에서만 열고 서버로 전송하지 않습니다.">
            <Icon name="pdf" size={15} />내 PDF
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
          <Icon name="mark" />
        </button>
      </div>
      {b.bookmark && (
        <button className="rd-savedmark" onClick={() => modal('bookmark')}>
          {b.bookmark}
        </button>
      )}
    </section>
  );
  const map = <PaperMap {...{ list, b, focus, go, group }} />;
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
        modal,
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
  return (
    <>
      <SiteHeader home={back} reading>
        <div className="rd-tools">
          {sync}
          {action}
          <button
            onClick={() => modal('pdf')}
            className="rd-export"
            aria-label="피드백 PDF"
            title="피드백 PDF"
          >
            <Icon name="pdf" />
            <span>피드백 PDF</span>
          </button>
          <button onClick={() => modal('tools')} aria-label="더보기">
            <Icon name="more" size={20} />
          </button>
        </div>
      </SiteHeader>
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
            <div className="rd-grid">
              <aside>
                {paper}
                {map}
              </aside>
              <div className="rd-column">{writerPane}</div>
            </div>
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
            <div className="rd-grid">
              <aside>{map}</aside>
              <div className="rd-column">{writerPane}</div>
            </div>
          </div>,
          side.document.body,
        )}
    </>
  );
}

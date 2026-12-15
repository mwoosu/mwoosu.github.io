'use client';
import React, { useRef, useState } from 'react';
import {
  moves,
  sections,
  guidance,
  sampleFor,
  editFrame,
  framesOf,
  hasText,
  hasPractice,
  isEmpty,
  appendFrame,
  frameName,
  framePatch,
  findFrames,
  groupFrames,
  sectionQuery,
  phraseSignal,
  makeSlot,
} from './frames.js';

function Ref({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
function Choices({ f, change, showRole = true, showSection = true }) {
  const guessed = showRole && !f.role && phraseSignal(f)?.role;
  return (
    <>
      {showSection && (
        <select
          aria-label="원문 섹션"
          value={f.section}
          onChange={(e) => change({ section: e.target.value })}
        >
          <option value="">섹션 선택</option>
          {Object.entries(sections).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      )}
      {showRole && (
        <select
          aria-label="문장의 쓰임"
          value={f.role}
          onChange={(e) => change({ role: e.target.value })}
        >
          <option value="">{guessed ? moves[guessed].ko + ' · 자동' : '쓰임 선택'}</option>
          {Object.entries(moves).map(([k, m]) => <option key={k} value={k}>{m.ko}</option>)}
        </select>
      )}
    </>
  );
}

function Example({ model: m, apply, lang = 'both' }) {
  return (
    <aside className="rd-sample">
      <div className="fr-top">
        <span>연습 예시 · {m.ko}</span>
        <Ref url={m.url}>관련 표현 · Phrasebank</Ref>
      </div>
      {m.excerpt && (
        <p className="fr-quote">
          <Ref url={m.paperSource}>원문 일부 · Kool et al. (2019) §4</Ref>
          <br />
          <span lang="en">{m.excerpt}</span>
        </p>
      )}
      <p lang="en" className="fr-model">
        {m.form}
      </p>
      {lang !== 'en' && <p className="fr-tip">{m.tip}</p>}
      <p className="rd-example">
        <span lang="en">{m.example[0]}</span>
        {lang !== 'en' && <span lang="ko">{m.example[1]}</span>}
      </p>
      {m.source && <Ref url={m.source}>예문의 근거</Ref>}
      {apply && (
        <button type="button" onClick={() => apply(m)}>
          이 틀로 써 보기
        </button>
      )}
    </aside>
  );
}
function Frame({ f, index, b, lang, edit, flush, remember, Line, toast }) {
  const [practice, setPractice] = useState(() => hasPractice(f));
  const showPractice = practice || hasPractice(f);
  // Keep a field mounted while the reader clears it to start over.
  const [reuseSeen, setReuseSeen] = useState(!!f.reuse);
  if (f.reuse && !reuseSeen) setReuseSeen(true);
  const [removing, setRemoving] = useState(false);
  const last = useRef(null);
  const root = useRef(null);
  const [active, setActive] = useState(() => !isEmpty(f));
  if (!active && !isEmpty(f)) setActive(true);
  function put(changes, key) {
    edit({ ...editFrame(b, f.id, changes), ...(key ? { focus: frameName(f.id, key) } : {}) });
  }
  function field(key, label, placeholder) {
    const name = frameName(f.id, key);
    return (
      <Line
        name={name}
        label={label}
        value={f[key]}
        placeholder={placeholder}
        english={key !== 'cue'}
        rows={key === 'cue' ? 1 : 2}
        remember={(e) => {
          remember(e);
          if (key === 'pattern' || key === 'quote') last.current = { el: e.currentTarget, key };
        }}
        flush={flush}
        write={(text) => put({ [key]: text }, key)}
      />
    );
  }
  function aim(key, pos) {
    const doc = root.current.ownerDocument;
    doc.defaultView.requestAnimationFrame(() => {
      const el = doc.getElementById('line-' + frameName(f.id, key));
      el?.focus({ preventScroll: true });
      if (pos) el?.setSelectionRange(pos.start, pos.end);
      el?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }
  function slot() {
    const sel = last.current;
    const patch = sel && makeSlot(sel.el.value, sel.el.selectionStart, sel.el.selectionEnd);
    if (!patch) {
      toast('원문이나 틀에서 다른 말로 바꿀 부분을 먼저 선택하세요.');
      return;
    }
    if (sel.key === 'quote' && f.pattern.trim()) {
      toast('작성한 틀이 있어요. 틀 안에서 바꿀 부분을 선택하세요.');
      return;
    }
    put({ pattern: patch.pattern }, 'pattern');
    aim('pattern', patch);
  }
  function remove() {
    const next = framesOf(b).filter((t) => t.id !== f.id);
    edit({ ...framePatch(next), focus: '' });
    setRemoving(false);
    setPractice(false);
    setActive(false);
    setReuseSeen(false);
    last.current = null;
  }
  const fid = (key) => 'line-' + frameName(f.id, key);
  return (
    <article className="fr-entry" ref={root} aria-label={'문장 ' + (index + 1)}>
      {field(
        'quote',
        '원문 문장',
        lang === 'en' ? 'Paste a sentence worth borrowing' : '내 글에도 쓰고 싶은 문장을 붙여 넣기',
      )}
      {active && (
        <>
          <div className="fr-meta">
            <Choices f={f} change={put} />
            <input
              type="text"
              maxLength={35}
              aria-label="원문 쪽수"
              value={f.page}
              placeholder="쪽수"
              title="원문 쪽수"
              onChange={(e) => put({ page: e.target.value })}
              onBlur={flush}
            />
            {!showPractice && (
              <button type="button" onClick={() => {
                setPractice(true);
                aim('pattern');
              }}>
                {lang === 'en' ? 'Practice writing' : '직접 연습하기'}
              </button>
            )}
            {(!isEmpty(f) || index > 0) && (
              <button className="fr-del" type="button" onClick={() => setRemoving(true)}>
                삭제
              </button>
            )}
          </div>
          {removing && (
            <div className="fr-top" role="alert">
              이 표현과 영작을 지울까요?<button onClick={() => setRemoving(false)}>취소</button>
              <button onClick={remove}>지우기</button>
            </div>
          )}
        </>
      )}
      {showPractice && (
        <>
          <div className="fr-top">
            <label htmlFor={fid('pattern')}>외울 틀</label>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={slot}>
              선택한 부분을 [ ]로
            </button>
          </div>
          {field('pattern', '외울 틀', '바꿔 쓸 부분만 [ ]로 남겨 보세요.')}
          <label htmlFor={fid('cue')}>우리말 단서</label>
          {field('cue', '우리말 단서', '어떤 말을 하고 싶을 때 쓸까?')}
          <label htmlFor={fid('mine')}>내 연구로 한 문장</label>
          {field('mine', '내 영작', '이번 실험에서 실제로 한 일을 영어로…')}
          {f.mine.trim() && (!f.before || f.before !== f.mine) && (
            <button type="button" onClick={() => put({ before: f.mine })}>
              {f.before ? '수정 전 문장 갱신' : '수정 전 문장 남기기'}
            </button>
          )}
          {f.before && (
            <blockquote>
              <small>수정 전</small>
              <p lang="en">{f.before}</p>
            </blockquote>
          )}
          {f.mine.trim() && !reuseSeen && (
            <button type="button" onClick={() => { setReuseSeen(true); aim('reuse'); }}>
              다른 내용으로 다시 쓰기
            </button>
          )}
          {reuseSeen && (
            <>
              <label htmlFor={fid('reuse')}>다시 쓴 문장</label>
              {field('reuse', '다시 쓴 문장', '다른 상황에 써 보기…')}
            </>
          )}
        </>
      )}
    </article>
  );
}
export function FrameEditor({ pending, ...props }) {
  const { b, edit } = props;
  const frames = framesOf(b);
  // A jump to the paste target must not create an empty saved entry.
  const draft = pending && !frames.some((f) => f.id === pending.id) ? pending : null;
  function add(e) {
    const doc = e.currentTarget.ownerDocument;
    const patch = appendFrame(b, crypto.randomUUID());
    edit(patch);
    doc.defaultView.requestAnimationFrame(() => {
      const el = doc.getElementById('line-' + patch.focus);
      el?.scrollIntoView({ block: 'center', behavior: 'instant' });
      el?.focus({ preventScroll: true });
    });
  }
  return (
    <div className="fr-writing">
      <h2>{props.lang === 'en' ? 'Saved sentences' : '담은 문장'}</h2>
      {(draft ? [...frames, draft] : frames).map((f, i) => (
        <Frame
          key={f.id}
          f={f}
          index={i}
          {...props}
          b={f === draft ? { ...b, frames: [...frames, draft] } : b}
        />
      ))}
      {!draft && frames.every((f) => !isEmpty(f)) && (
        <button className="fr-add" type="button" onClick={add}>
          + 한 문장 더
        </button>
      )}
    </div>
  );
}

// Keep source text intact and only emphasize the words actually present in it.
function Original({ text, signal, conceal = false }) {
  const quote = text.trim();
  if (!signal) return quote;
  const parts = [];
  let cursor = 0;
  for (const [start, end] of signal.ranges) {
    parts.push(quote.slice(cursor, start), conceal
      ? <span key={start} className="fr-gap" aria-label="가린 표현">[…]</span>
      : <strong key={start}>{quote.slice(start, end)}</strong>,
    );
    cursor = end;
  }
  return [...parts, quote.slice(cursor)];
}

function CollectedSentence({ entry, by, save, showEntry, hidden }) {
  const { f, title, ref, paperId, signal, usage } = entry;
  const [reveal, setReveal] = useState(false);
  const visible = !hidden || reveal;
  const source = [ref || title, f.page.trim() && 'p. ' + f.page.trim()].filter(Boolean).join(' · ');
  const hint = !f.cue.trim() && !signal && f.quote.trim().split(/\s+/).length > 5;
  return (
    <article className="fr-row">
      {f.cue.trim() && <p className="fr-meaning pre">{f.cue}</p>}
      {visible && (
        <>
          {f.quote.trim() && (
            <p className="fr-original pre" lang="en"><Original text={f.quote} signal={signal} /></p>
          )}
          {f.pattern.trim() && <p className="fr-pattern pre" lang="en"><small>틀</small>{f.pattern}</p>}
          {f.mine.trim() && <p className="fr-personal pre" lang="en"><small>내 영작</small>{f.mine}</p>}
          {f.reuse.trim() && <p className="fr-personal pre" lang="en"><small>다시 쓴 문장</small>{f.reuse}</p>}
          {f.before.trim() && !f.mine.trim() && <p className="fr-personal pre" lang="en"><small>수정 전</small>{f.before}</p>}
        </>
      )}
      {hidden && !reveal && signal ? (
        <button className="fr-concealed pre" lang="en" onClick={() => setReveal(true)} title="표현 보기">
          <Original text={f.quote} signal={signal} conceal />
        </button>
      ) : hidden && (
        <button className="fr-reveal" aria-expanded={reveal} onClick={() => setReveal(!reveal)}>
          {reveal ? '다시 가리기' : hint ? f.quote.trim().split(/\s+/).slice(0, 3).join(' ') + ' …' : '문장 보기'}
        </button>
      )}
      <div className="fr-citation">
        <Choices
          f={f}
          showRole={by === 'section' || !usage}
          showSection={by === 'usage' || !f.section}
          change={(patch) => save(paperId, f.id, patch)}
        />
        <button
          type="button"
          className="fr-source"
          title={title}
          aria-label={title + '에서 이 문장 보기'}
          onClick={() => showEntry(paperId, f.id)}
        >
          {source}
        </button>
      </div>
    </article>
  );
}

export function FrameBank({ records, save, error, showEntry, openCurrent, useExample, lang }) {
  const [by, setBy] = useState('usage');
  const [q, setQ] = useState('');
  const [hide, setHide] = useState(false);
  const [example, setExample] = useState('');
  const root = useRef(null);
  const any = records.some((r) => framesOf(r.body).some(hasText));
  const chapter = by === 'section' ? sectionQuery(q) : '';
  const groups = groupFrames(findFrames(records, '', chapter, chapter ? '' : q), by);
  function resetScroll() {
    const dialog = root.current?.closest('dialog');
    if (dialog) dialog.scrollTop = 0;
  }
  return (
    <div className="fr-bank" ref={root}>
      {any ? (
        <>
          <div className="fr-nav">
            <div className="fr-sort" role="group" aria-label="문장 모으는 기준">
              {[['usage', '쓰임별'], ['section', '섹션별']].map(([key, label]) => (
                <button key={key} aria-pressed={by === key} onClick={() => { setBy(key); resetScroll(); }}>
                  {label}
                </button>
              ))}
            </div>
            <label className="fr-check">
              <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
              표현 가리기
            </label>
            <input
              type="search"
              className="fr-search"
              aria-label="모은 문장 검색"
              placeholder="표현, 쓰임, 섹션, 논문 검색"
              value={q}
              onChange={(e) => { setQ(e.target.value); resetScroll(); }}
            />
          </div>
          {error && <p role="alert">{error}</p>}
          {groups.map(({ key, name, subtitle, items }) => (
            <section key={by + ':' + key} className="fr-group">
              <h3>{name}{subtitle && <small>{subtitle}</small>}</h3>
              {items.map((entry) => (
                <CollectedSentence
                  key={entry.paperId + ':' + entry.f.id + ':' + hide}
                  entry={entry}
                  by={by}
                  save={save}
                  showEntry={showEntry}
                  hidden={hide}
                />
              ))}
            </section>
          ))}
          {!groups.length && <p className="fr-empty">일치하는 문장이 없어요.</p>}
        </>
      ) : (
        <div className="fr-empty">
          <p>여러 논문에서 담은 원문을 쓰임별이나 섹션별로 나란히 볼 수 있어요.</p>
          <button type="button" onClick={openCurrent}>이 논문에서 첫 문장 담기</button>
        </div>
      )}
      {!hide && (
        <footer>
          <select aria-label="쓰임별 예시 선택" value={example} onChange={(e) => setExample(e.target.value)}>
            <option value="">쓰임별 예시</option>
            {Object.entries(moves).map(([k, m]) => <option key={k} value={k}>{m.ko}</option>)}
          </select>
          {example && <Example lang={lang} model={sampleFor(example)} apply={useExample} />}
          {any && <p>쓰임은 원문에서 추정해요. 직접 선택한 쓰임이 우선해요.</p>}
          <Ref url={guidance.principles}>표현 고르기</Ref>
          <Ref url={guidance.korean}>한국인 대학원생의 표현 사용</Ref>
          <Ref url={guidance.engineering}>공학논문작성법</Ref>
          <Ref url={guidance.practice}>간격을 두고 연습하기</Ref>
        </footer>
      )}
    </div>
  );
}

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
  makeSlot,
} from './frames.js';

function Ref({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
function Choices({ role, section, change, filter = false }) {
  return (
    <>
      <select
        aria-label={filter ? '쓰임별로 찾기' : '문장의 쓰임'}
        value={role}
        onChange={(e) => change({ role: e.target.value })}
      >
        <option value="">{filter ? '모든 쓰임' : '쓰임 선택'}</option>
        {Object.entries(moves).map(([k, m]) => (
          <option key={k} value={k}>
            {m.ko} · {m.en}
          </option>
        ))}
      </select>
      <select
        aria-label={filter ? '섹션별로 찾기' : '원문 섹션'}
        value={section}
        onChange={(e) => change({ section: e.target.value })}
      >
        <option value="">{filter ? '모든 섹션' : '원문 섹션'}</option>
        {Object.entries(sections).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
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
            {showPractice && <Choices role={f.role} section={f.section} change={put} />}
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
          {reuseSeen && (
            <>
              <label htmlFor={fid('reuse')}>문장집에서 다시 쓴 문장</label>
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

export function FrameBank({
  records,
  save,
  flush,
  status,
  showEntry,
  openCurrent,
  useExample,
  lang,
}) {
  const [filters, setFilters] = useState({ role: '', section: '' });
  const [q, setQ] = useState('');
  const [hide, setHide] = useState(false);
  const { role, section } = filters;
  const found = findFrames(records, role, section, q);
  const any = found.length > 0 || records.some((r) => framesOf(r.body).some(hasText));
  return (
    <div className="fr-bank">
      <div className="fr-top fr-intro">
        <p className="fr-help">
          {any ? '다시 쓸 표현을 쓰임별로 찾아보세요.' : '원문을 한 문장만 옮겨도 여기에 모여요.'}
        </p>
        <button onClick={openCurrent}>이 논문에 적기</button>
      </div>
      <div className="fr-meta">
        <Choices filter {...filters} change={(patch) => setFilters({ ...filters, ...patch })} />
      </div>
      <input
        type="search"
        placeholder="표현, 우리말 단서, 논문 제목"
        aria-label="문장 검색"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {any && (
        <div className="fr-top">
          <label className="fr-check">
            <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
            영어 가리기
          </label>
          <small role="status">{status}</small>
        </div>
      )}
      {found.map(({ paperId, title, ref, f }) => (
        <article className="fr-row" key={paperId + '_' + f.id}>
          <p className="fr-role">
            {[moves[f.role]?.ko || '미분류', sections[f.section], f.page.trim() && 'p. ' + f.page]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <button
            type="button"
            className="fr-source"
            onClick={() => showEntry(paperId, f.id)}
            title={ref}
          >
            {title}
          </button>
          {f.cue && <p className="pre">{f.cue}</p>}
          {!hide && (
            <>
              {f.pattern && (
                <p lang="en" className="fr-model pre">
                  {f.pattern}
                </p>
              )}
              {f.quote && (
                <p lang="en" className="fr-quote pre">
                  <small>원문　</small>
                  {f.quote}
                </p>
              )}
              {f.mine && (
                <p lang="en" className="pre">
                  <small>내 영작　</small>
                  {f.mine}
                </p>
              )}
            </>
          )}
          <textarea
            lang="en"
            aria-label="다시 쓰기"
            rows={3}
            value={f.reuse}
            onChange={(e) => save(paperId, f.id, e.target.value)}
            onBlur={flush}
            placeholder="다른 실험이나 논문에 한 번 더 써 보기…"
          />
        </article>
      ))}
      {!found.length && any && <p className="meta">조건에 맞는 기록이 없어요.</p>}
      {!hide && (!any || role) && (
        <Example lang={lang} model={sampleFor(role)} apply={useExample} />
      )}
      <footer>
        <p>
          일반적인 어순과 어울리는 단어만 가져오세요. 다른 연구의 아이디어나 결과를 쓸 때는 원
          논문을 인용하세요.
        </p>
        <Ref url={guidance.principles}>틀을 고르는 기준</Ref>
        <Ref url={guidance.korean}>한국인 대학원생의 표현 사용</Ref>
        <Ref url={guidance.engineering}>공학논문작성법 7강부터</Ref>
        <Ref url={guidance.practice}>간격을 두고 연습하기</Ref>
      </footer>
    </div>
  );
}

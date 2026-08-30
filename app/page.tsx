import Link from 'next/link';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { getAllPosts, getCategoryCounts } from '../lib/posts';
import { categoryLabels, siteConfig } from '../lib/site';

export default function Home() {
  const notes = getAllPosts().slice(0, 3);
  const categoryCounts = getCategoryCounts();

  return (
    <main>
      <SiteHeader />

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> Papers, experiments &amp; unfinished thoughts
          </p>
          <h1>
            읽고, 의심하고,
            <br />
            다시 써보는 <em>연구 노트.</em>
          </h1>
          <p className="hero-description">
            논문에서 건진 문장, 실험에서 배운 것, 아직 답을 찾지 못한 질문을
            기록합니다. 완성된 지식보다 생각이 자라는 과정을 남깁니다.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" href={`/notes/${notes[0]?.slug ?? ''}`}>
              최근 글 읽기 <span aria-hidden="true">→</span>
            </Link>
            <Link className="text-button" href="/about">
              이 연구 노트에 관하여
            </Link>
          </div>
        </div>

        <aside className="desk-note" aria-label="현재 연구 메모">
          <div className="paperclip" aria-hidden="true" />
          <p className="desk-label">ON MY DESK — {siteConfig.currentDesk.month}</p>
          <p className="desk-quote">“{siteConfig.currentDesk.quote}”</p>
          <div className="desk-rule" />
          <dl>
            <div><dt>Reading</dt><dd>{siteConfig.currentDesk.reading}</dd></div>
            <div><dt>Exploring</dt><dd>{siteConfig.currentDesk.exploring}</dd></div>
            <div><dt>Writing</dt><dd>{siteConfig.currentDesk.writing}</dd></div>
          </dl>
          <span className="scribble" aria-hidden="true">keep asking ↗</span>
        </aside>
      </section>

      <section className="notes-section" id="notes">
        <div className="section-heading">
          <div>
            <p className="section-kicker">LATEST NOTES</p>
            <h2>최근에 쓴 글</h2>
          </div>
          <Link href="/notes">모든 글 보기 <span aria-hidden="true">↗</span></Link>
        </div>

        <div className="note-list">
          {notes.map((note, index) => (
            <article className="note-row" key={note.slug}>
              <span className="note-index">{String(index + 1).padStart(2, '0')}</span>
              <div className="note-content">
                <p className="note-meta"><span>{note.categoryLabel}</span>{note.date.replaceAll('-', '.')}</p>
                <h3><Link href={`/notes/${note.slug}`}>{note.title}</Link></h3>
                <p>{note.description}</p>
              </div>
              <Link className="note-arrow" href={`/notes/${note.slug}`} aria-label={`${note.title} 읽기`}>↗</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="topics-section" id="topics">
        <p className="section-kicker">A SMALL INDEX</p>
        <h2>관심사를 따라 읽기</h2>
        <div className="topic-list">
          {Object.entries(categoryLabels).map(([category, label], index) => (
            <Link href={`/notes?category=${category}`} key={category}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {label}
              <b>{String(categoryCounts[category] ?? 0).padStart(2, '0')}</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <p className="margin-note">A NOTE ABOUT THIS PLACE</p>
        <div>
          <p className="section-kicker">ABOUT</p>
          <h2>연구하는 사람의 열린 서랍</h2>
          <p>
            이곳은 논문을 읽고 연구를 진행하며 생긴 생각을 오래 보관하기 위한
            개인 아카이브입니다. 매끈한 결과만 보여주기보다 질문이 바뀌는 과정과
            시행착오까지 솔직하게 기록하려 합니다.
          </p>
          <Link href="/about">조금 더 알아보기 <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

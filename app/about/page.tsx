import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { siteConfig } from '../../lib/site';

export const metadata: Metadata = {
  title: '소개 — mwoosu.fieldnotes',
  description: '이 연구 노트를 쓰는 이유와 기록하는 방식.',
};

export default function AboutPage() {
  return (
    <main>
      <SiteHeader />
      <section className="about-page">
        <aside>
          <p className="margin-note">NICE TO MEET YOU</p>
          <div className="portrait-placeholder" aria-hidden="true">M</div>
          <p className="portrait-caption">RESEARCHER · NOTE TAKER</p>
        </aside>
        <div className="about-copy">
          <p className="section-kicker">ABOUT THIS NOTEBOOK</p>
          <h1>연구하는 사람의<br />열린 서랍입니다.</h1>
          <p className="about-lead">
            안녕하세요. 논문을 읽고 연구를 진행하며 생긴 생각을 오래 보관하기 위해
            이 작은 아카이브를 만들었습니다.
          </p>
          <p>
            훌륭한 연구는 완성된 답보다 좋은 질문에서 시작된다고 믿습니다. 그래서
            이곳에는 매끈한 결과만이 아니라 가설이 바뀐 순간, 잘되지 않은 실험,
            아직 설명하지 못한 관찰도 함께 남깁니다.
          </p>
          <p>
            주로 논문 노트, 주간 연구 기록, 방법론과 도구, 그리고 언젠가 연구가 될지
            모르는 작은 아이디어를 씁니다. 모든 글은 Markdown으로 작성하고 GitHub에
            보관합니다.
          </p>
          <div className="about-links">
            <Link className="primary-button" href="/notes">글 둘러보기 <span>→</span></Link>
            <a className="text-button" href={siteConfig.github} target="_blank" rel="noreferrer">GitHub에서 만나기 ↗</a>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}

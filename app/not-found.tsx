import Link from 'next/link';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';

export default function NotFound() {
  return (
    <main>
      <SiteHeader />
      <section className="not-found">
        <p className="section-kicker">404 · A MISSING NOTE</p>
        <h1>이 페이지는 아직<br />노트에 없습니다.</h1>
        <p>주소가 바뀌었거나, 아직 공개되지 않은 글일 수 있어요.</p>
        <Link className="primary-button" href="/">첫 페이지로 돌아가기 <span>→</span></Link>
      </section>
      <SiteFooter />
    </main>
  );
}

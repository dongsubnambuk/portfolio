import { useState } from "react";
import { Problems } from "../components/problems";
import { notesOf, pageMeta, site } from "../data/site";

export const meta = () => pageMeta("풀었던 문제", `서비스를 만들며 만난 문제 ${site.notes.length}개의 원인과 해결 방법입니다.`);

export default function Notes() {
  const [slug, setSlug] = useState("");
  const shown = slug ? notesOf(slug) : site.notes;
  return (
    <main id="main" className="areas">
      <header className="open short">
        <p>프로젝트 {site.projects.length}개에서 만난 문제 {site.notes.length}개</p>
        <h1 tabIndex={-1}><span>풀었던 문제</span></h1>
        <p className="what">무엇이 문제였고 어떻게 고쳤는지 적었습니다.</p>
      </header>
      <section className="zone solved" aria-label="문제 목록">
      <div className="filter" role="group" aria-label="서비스로 거르기">
        <button aria-pressed={!slug} onClick={() => setSlug("")}>전체</button>
        {site.projects.map((p) => <button key={p.slug} aria-pressed={slug === p.slug} onClick={() => setSlug(p.slug)}>{p.name}</button>)}
      </div>
      <p className="sr" role="status">{shown.length}개를 보여 주고 있습니다.</p>
      <Problems notes={shown} showProject />
      </section>
    </main>
  );
}

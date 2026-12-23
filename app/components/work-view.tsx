import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { casesOf, MENU } from "../data/menu";
import { sampleNotes } from "../data/site";
import { ProjectPreview } from "./project-preview";
import { Screens } from "./screens";

export function WorkView({ slug }: { slug: string }) {
  const cases = casesOf(slug);
  const i = MENU.findIndex((m) => m.slug === slug);
  const p = MENU[i];
  const next = MENU[(i + 1) % MENU.length];

  return (
    <main id="main" className="work room" data-p={slug}>
      <header className="head">
        <Link className="more work-back" to={`/work?group=${p.groupId}`} viewTransition><ArrowLeft size={17} /> {p.groupTitle} 목록</Link>
        <div className="work-title">
          <h1 tabIndex={-1}>{p.name}</h1>
          <p>{p.service}</p>
        </div>
        <ProjectPreview project={p} />
        <dl className="project-facts work-overview">
          <div><dt>역할</dt><dd>{p.role}</dd></div>
          <div><dt>기여 범위</dt><dd>{p.scope}</dd></div>
          <div><dt>구성</dt><dd>{p.context}</dd></div>
        </dl>
      </header>
      <section className="contributions" aria-labelledby="contributions-title">
        <h2 id="contributions-title">역할과 기여</h2>
        <ul className="contribution-grid">
          {p.contribution.map(({ area, ownership, detail }) => (
            <li key={area}>
              <p className="ownership">{ownership}</p>
              <h3>{area}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </section>
      {p.images.length > 0 && <Screens shots={p.images} note={sampleNotes[slug]} />}
      <section className="project-cases" id="cases" aria-labelledby="cases-title">
        <h2 id="cases-title">개발 사례</h2>
        {p.groupId === "company" && <p className="public-scope">회사 프로젝트의 내부 화면과 운영 정보는 비공개 처리했습니다.</p>}
        <ul className="cases">
          {cases.map((note) => (
            <li key={note.slug}>
              <Link className="case-link" to={`/work/${slug}/${note.slug}`} viewTransition>
                <h3>{note.title}</h3>
                <p>{"summary" in note ? note.summary.problem : note.story[0]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="about" aria-labelledby="about-title">
        <h2 id="about-title">프로젝트 정보</h2>
        <dl className="project-facts">
          <div><dt>{p.groupId === "company" ? "개발 범위" : "기술"}</dt><dd>{p.tools.join(", ")}</dd></div>
          {p.links.length > 0 && <div><dt>링크</dt><dd className="links">{p.links.map((l) => <a key={l.href} className="more" href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>)}</dd></div>}
        </dl>
      </section>
      <Link className="next" to={`/work/${next.slug}`} viewTransition>
        <span>다음 프로젝트</span>
        <b>{next.name} <ArrowRight /></b>
      </Link>
    </main>
  );
}

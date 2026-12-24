import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { MENU } from "../data/menu";
import { stories } from "../data/atlas";
import { sampleNotes } from "../data/site";
import { ProjectPreview } from "./project-preview";
import { Screens } from "./screens";

function ProjectStory({ slug }: { slug: string }) {
  const story = stories[slug];
  return (
    <article id="cases" className="project-story" aria-labelledby="story-title">
      <header>
        <p>{story.topic}</p>
        <h2 id="story-title">{story.headline}</h2>
      </header>
      <section>
        <h3><span aria-hidden>01.</span> 문제 상황</h3>
        <p>{story.problem}</p>
      </section>
      <section>
        <h3><span aria-hidden>02.</span> 원인 분석</h3>
        <p>{story.cause}</p>
      </section>
      <section>
        <h3><span aria-hidden>03.</span> 해결 전략과 구현</h3>
        <p><strong>{story.strategy}</strong></p>
        <dl className="implementation">
          {story.steps.map(([label, detail]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        {story.comparison && <table>
          <caption className="sr">변경 전후 비교</caption>
          <thead><tr><th scope="col">구분</th><th scope="col">변경 전</th><th scope="col">변경 후</th></tr></thead>
          <tbody>{story.comparison.map(([title, before, after]) =>
            <tr key={title}><th scope="row">{title}</th><td>{before}</td><td>{after}</td></tr>
          )}</tbody>
        </table>}
      </section>
      <section>
        <h3><span aria-hidden>04.</span> 개선 결과</h3>
        <ul>{story.results.map(result => <li key={result}>{result}</li>)}</ul>
        {story.evidence && <p className="evidence">{story.evidence}</p>}
      </section>
    </article>
  );
}

export function WorkView({ slug }: { slug: string }) {
  const i = MENU.findIndex(m => m.slug === slug);
  const p = MENU[i];
  const next = MENU[(i + 1) % MENU.length];
  const { state } = useLocation();
  const back = state?.from ?? "/work";

  return (
    <main id="main" className="work room" data-p={slug}>
      <header className="head">
        <Link className="work-back" to={back} viewTransition><ArrowLeft size={17} /> 프로젝트 목록</Link>
        <div className="work-title">
          <h1 tabIndex={-1} style={{width:"fit-content",viewTransitionName:"project-" + p.slug}}>{p.name}</h1>
          <p>{p.service}</p>
        </div>
        <dl className="project-facts work-overview">
          <div><dt>담당</dt><dd>{p.scope}</dd></div>
          <div><dt>기술</dt><dd>{p.tools.join(" · ")}</dd></div>
          {p.slug === "dallimo" && <div><dt>운영</dt><dd>App Store 출시 후 서버 운영 종료</dd></div>}
        </dl>
        <ProjectPreview project={p} />
      </header>
      <ProjectStory slug={p.slug} />
      {p.images.length > 0 && <Screens shots={p.images} note={sampleNotes[slug]} />}
      {p.links.length > 0 && <div className="links resources">
        {p.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
          {l.text} <ArrowUpRight size={16} aria-hidden/><span className="sr"> 새 창</span>
        </a>)}
      </div>}
      <Link className="next" to={"/work/" + next.slug} viewTransition>
        <span>다음 프로젝트</span>
        <b>{next.name} <ArrowRight /></b>
      </Link>
    </main>
  );
}

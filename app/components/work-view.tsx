import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useEffect } from "react";
import { projects, type Story } from "../data/atlas";
import type { Chapter } from "../data/company-work";
import { sampleNotes } from "../data/site";
import { ProjectPreview } from "./project-preview";
import { Screens } from "./screens";

function Implementation({ steps, comparison }: Pick<Chapter, "steps" | "comparison">) {
  return <>
    <dl className="implementation">
      {steps.map(([label, detail]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
    {comparison && <table>
      <caption className="sr">변경 전후 비교</caption>
      <thead><tr><th scope="col">구분</th><th scope="col">변경 전</th><th scope="col">변경 후</th></tr></thead>
      <tbody>{comparison.map(([title, before, after]) =>
        <tr key={title}><th scope="row">{title}</th><td>{before}</td><td>{after}</td></tr>
      )}</tbody>
    </table>}
  </>;
}

function CompanyWork({ chapters, chapter }: { chapters: Chapter[]; chapter?: string }) {
  // Keep shared case URLs useful without hiding the rest of the project.
  const target = chapter === "toggle" ? "motor" : chapter;
  useEffect(() => {
    if (target && !window.location.hash) document.getElementById(target)?.scrollIntoView();
  }, [target]);
  return (
    <div id="cases" className="project-story company-work">
      {chapters.map((c, i) =>
        <article key={c.id} id={c.id} aria-labelledby={c.id + "-title"}>
          <header>
            <p><span aria-hidden>{String(i + 1).padStart(2, "0")}</span> {c.topic}</p>
            <h2 id={c.id + "-title"}>{c.headline}</h2>
          </header>
          <p>{c.context}</p>
          <Implementation steps={c.steps} comparison={c.comparison} />
          {c.outcome && <p className="chapter-result">{c.outcome}</p>}
          {chapter === "toggle" && c.id === target && <Link className="more" to="/ai" viewTransition>AI와 함께 고친 과정 보기</Link>}
        </article>
      )}
    </div>
  );
}

function ProjectStory({ story }: { story: Story }) {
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
        <Implementation steps={story.steps} comparison={story.comparison} />
      </section>
      <section>
        <h3><span aria-hidden>04.</span> 개선 결과</h3>
        <ul>{story.results.map(result => <li key={result}>{result}</li>)}</ul>
        {story.evidence && <p className="evidence">{story.evidence}</p>}
      </section>
    </article>
  );
}

export function WorkView({ slug, chapter }: { slug: string; chapter?: string }) {
  const i = projects.findIndex(m => m.slug === slug);
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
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
          {p.period && <div><dt>기간</dt><dd>{p.period}</dd></div>}
          {p.team && <div><dt>팀 구성</dt><dd>{p.team}</dd></div>}
          <div><dt>담당</dt><dd>{p.scope}</dd></div>
          <div><dt>기술</dt><dd>{p.tools.join(" · ")}</dd></div>
          {p.slug === "dallimo" && <div><dt>운영</dt><dd>App Store 출시 후 서버 운영 종료</dd></div>}
        </dl>
        <ProjectPreview project={p} />
      </header>
      {"chapters" in p ? <CompanyWork chapters={p.chapters} chapter={chapter} /> : <ProjectStory story={p.story} />}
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

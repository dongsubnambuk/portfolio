import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { courseRule, projects, type Story } from "../data/atlas";
import type { Chapter } from "../data/company-work";
import { featured, projectGroups } from "../data/menu";
import { sampleNotes, type Project } from "../data/site";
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

function ChapterNav({ chapters }: { chapters: Chapter[] }) {
  const { pathname, state } = useLocation();
  const [active, setActive] = useState(chapters[0].id);
  useEffect(() => {
    const sections = chapters.map(c => document.getElementById(c.id)!);
    const update = () => {
      const line = Math.max(180, innerHeight * .32);
      const current = sections.filter(el => el.getBoundingClientRect().top <= line).at(-1);
      setActive((current ?? sections[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [chapters]);
  return <nav className="chapter-nav" aria-label="구현 사례">
    {chapters.map(c => <Link key={c.id} to={pathname + "#" + c.id} state={state}
      replace aria-current={active === c.id ? "location" : undefined}>{c.label}</Link>)}
  </nav>;
}

function CompanyWork({ chapters, chapter }: { chapters: Chapter[]; chapter?: string }) {
  // Keep shared case URLs useful without hiding the rest of the project.
  const target = chapter === "toggle" ? "motor" : chapter;
  useEffect(() => {
    if (target && !window.location.hash) document.getElementById(target)?.scrollIntoView();
  }, [target]);
  return (
    <div id="cases" tabIndex={-1} className="project-story company-work">
      {chapters.map((c, i) =>
        <article key={c.id} id={c.id} tabIndex={-1} aria-labelledby={c.id + "-title"}>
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

function Resource({ link }: { link: Project["links"][number] }) {
  return <a href={link.href} target="_blank" rel="noreferrer">
    {link.text} <ArrowUpRight size={16} aria-hidden/><span className="sr"> 새 창</span>
  </a>;
}

function ProjectStory({ story, proof }: { story: Story; proof?: Project["links"][number] }) {
  return (
    <article id="cases" tabIndex={-1} className="project-story" aria-labelledby="story-title">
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
        {proof && <div className="links resources proof"><Resource link={proof} /></div>}
      </section>
    </article>
  );
}

export function WorkView({ slug, chapter }: { slug: string; chapter?: string }) {
  const p = projects.find(m => m.slug === slug)!;
  const { state } = useLocation();
  const from = state?.from as string | undefined;
  const group = new URLSearchParams(from?.split("?")[1] ?? "").get("group");
  const selection = projectGroups.find(g => g.id === group);
  const home = from === "/";
  const list = home ? featured : selection?.projects ?? projects;
  const next = list[list.findIndex(item => item.slug === slug) + 1];
  const back = from ? from + "#" + slug : "/work";
  const listName = home ? "대표 프로젝트" : selection?.title ?? "프로젝트";
  const proof = p.links.find(link => link.text === "성능 테스트 기록");
  const resources = p.links.filter(link => link !== proof);

  return (
    <main id="main" className="work room" data-p={slug}>
      <header className="head">
        <Link className="work-back" to={back} viewTransition><ArrowLeft size={17} /> {listName} 목록</Link>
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
      {slug === "dallimo" && <p id="course" className="course-rule" tabIndex={-1}>{courseRule}</p>}
      {"chapters" in p ? <>
        <ChapterNav chapters={p.chapters} />
        <CompanyWork chapters={p.chapters} chapter={chapter} />
      </> : <ProjectStory story={p.story} proof={proof} />}
      {p.images.length > 0 && <Screens shots={p.images} note={sampleNotes[slug]} />}
      {resources.length > 0 && <div className="links resources">
        {resources.map(link => <Resource key={link.href} link={link} />)}
      </div>}
      {next ? <Link className="next" to={"/work/" + next.slug} state={state} viewTransition>
        <span>다음 {selection?.title ?? "프로젝트"}</span>
        <b>{next.name} <ArrowRight /></b>
      </Link> : <Link className="next" to={home ? "/work" : back} viewTransition>
        <b>{home ? "전체 프로젝트 보기" : listName + " 목록으로"} <ArrowRight /></b>
      </Link>}
    </main>
  );
}

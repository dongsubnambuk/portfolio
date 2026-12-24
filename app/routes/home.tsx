import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { CodeMark } from "../components/code-mark";
import { Arrival } from "../components/arrival";
import { projects } from "../data/atlas";
import { projectGroups } from "../data/menu";
import { pageMeta, site } from "../data/site";
import { CaseMark } from "../components/case-mark";

export const meta = () => pageMeta(site.title, site.intro);

function FrontendTitle() {
  return <h1 tabIndex={-1} aria-label="프론트엔드 개발자 서동섭입니다. Front-end Developer">
    <span className="title-line" lang="en"><span>Front<svg aria-hidden viewBox="0 0 80 40" fill="none">
      {Array.from({length:7}, (_,i) =>
        <path key={i} d={`M0 ${i*4+8} C34 ${i*4+8} 46 ${32-i*4} 80 ${32-i*4}`} stroke="currentColor" strokeWidth="2.6" />)}
    </svg>end</span></span>
    <span className="title-line" lang="en"><span>Developer</span></span>
  </h1>;
}

function FeaturedWork({ project:p }: { project: typeof projects[number] }) {
  const url = "/work/" + p.slug;
  return (
    <article id={p.slug} className="feature">
      <Link to={url} viewTransition className="feature-link">
        <CaseMark slug={p.slug}/>
        <h3><span style={{viewTransitionName:"project-" + p.slug}}>{p.name}</span><ArrowUpRight size={19} aria-hidden/></h3>
        <p>{p.groupId === "company" ? p.scope : p.tools.join(" · ")}</p>
      </Link>
      <details>
        <summary>{p.headline}<span><Plus size={19} aria-hidden/></span></summary>
        <div className="feature-story">
          <p>{p.decision}</p>
          <Link to={url + "/" + p.note} viewTransition>{p.link} <ArrowUpRight size={17}/></Link>
        </div>
      </details>
    </article>
  );
}

export default function Home(){
  const reduced = useReducedMotion();
  const [params] = useSearchParams();
  const legacy = params.get("project");

  useEffect(() => {
    if (!legacy || !projects.some(p => p.slug === legacy)) return;
    const article = document.getElementById(legacy);
    const details = article?.querySelector("details");
    if (details) details.open = true;
    article?.scrollIntoView({block:"center"});
  }, [legacy]);

  return <main className="home" id="main">
    <Arrival/>
    <section className="opening" aria-label="소개">
      <div className="intro">
        <FrontendTitle/>
        <p className="hero-copy">{site.intro}</p>
        <dl className="stack" aria-label="사용 기술">
          <div><dt>웹</dt><dd>React<span>TypeScript</span></dd></div>
          <div><dt>앱</dt><dd>React Native<span>SwiftUI</span></dd></div>
          <div><dt>서버</dt><dd>Spring Boot<span>MySQL · Redis</span></dd></div>
        </dl>
      </div>
      <a href="#projects" className="jump" onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const work = document.getElementById("projects")!;
        work.focus({ preventScroll:true });
        work.scrollIntoView({ behavior:reduced ? "instant" : "smooth" });
      }}><span><ArrowDown size={20}/></span>개발 사례 보기</a>
      <CodeMark/>
    </section>
    <section className="collection" id="projects" aria-label="프로젝트" tabIndex={-1}>
      <div className="collection-title">
        <h2><span>개발</span> <span>사례</span><sup>{projects.length}<span className="sr">건</span></sup></h2>
        <Link className="all-work" to="/work" viewTransition>전체 프로젝트 <ArrowUpRight size={18}/></Link>
      </div>
      {projectGroups.map(group =>
        <section className="work-group" key={group.id} data-group={group.id} aria-labelledby={group.id + "-label"}>
          <h2 id={group.id + "-label"}>{group.title}{group.id === "company" && <span>유비엔</span>}</h2>
          <div className="feature-list">
            {projects.filter(p => p.groupId === group.id).map(p => <FeaturedWork key={p.slug} project={p}/>)}
          </div>
        </section>)}
    </section>
  </main>;
}

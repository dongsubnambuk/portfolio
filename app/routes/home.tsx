import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { ArrowDown } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { CodeMark } from "../components/code-mark";
import { Arrival } from "../components/arrival";
import { ProjectCard } from "../components/project-card";
import { MENU, projectGroups } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta();

export default function Home() {
  const reduced = useReducedMotion();
  const [params] = useSearchParams();
  const legacy = params.get("project");

  useEffect(() => {
    if (legacy && MENU.some(p => p.slug === legacy)) {
      document.getElementById(legacy)?.scrollIntoView({ block: "center" });
    }
  }, [legacy]);

  return <main className="home" id="main">
    <Arrival />
    <section className="opening" aria-label="소개">
      <div className="intro">
        <h1 tabIndex={-1}>
          <span className="title-line"><span>{site.name}</span></span>
          <span className="title-line"><span>프론트엔드 개발자</span></span>
        </h1>
        <p className="hero-copy">{site.intro}</p>
        <a href="#projects" className="jump" onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const work = document.getElementById("projects")!;
          work.focus({ preventScroll: true });
          work.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
        }}>프로젝트 보기 <ArrowDown size={18} aria-hidden /></a>
      </div>
      <CodeMark />
    </section>
    <section className="collection" id="projects" aria-labelledby="projects-title" tabIndex={-1}>
      <h2 id="projects-title">프로젝트</h2>
      {projectGroups.map(group =>
        <section className="work-group" key={group.id} data-group={group.id} aria-labelledby={group.id + "-label"}>
          <h3 id={group.id + "-label"}>{group.title}{group.id === "company" && <span>유비엔</span>}</h3>
          <ul className="feature-list">
            {group.projects.map(p => <li key={p.slug} className="feature" id={p.slug}>
              <ProjectCard project={p} home />
            </li>)}
          </ul>
        </section>)}
    </section>
  </main>;
}

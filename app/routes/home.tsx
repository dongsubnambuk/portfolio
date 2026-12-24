import { useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { CodeMark } from "../components/code-mark";
import { Arrival } from "../components/arrival";
import { ProjectCard } from "../components/project-card";
import { MENU, featured, featuredGroups } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta();

export default function Home() {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const legacy = params.get("project") ?? hash.slice(1);

  useEffect(() => {
    if (legacy && MENU.some(p => p.slug === legacy)) {
      if (!featured.some(p => p.slug === legacy)) {
        navigate("/work#" + legacy, { replace: true });
        return;
      }
      if (!hash) document.getElementById(legacy)?.scrollIntoView({ block: "center" });
    }
  }, [legacy, navigate, hash]);

  return <main className="home" id="main">
    <Arrival />
    <section className="opening" aria-label="소개">
      <div className="intro">
        <h1 tabIndex={-1} aria-label={site.name + " · 프론트엔드 개발자"}>
          <span className="title-line"><span>{site.name}</span></span>
          <span className="title-line title-role" lang="en"><span>Front<svg aria-hidden viewBox="0 0 80 40" fill="none">
            {Array.from({ length: 7 }, (_, i) =>
              <path key={i} d={`M0 ${i*4+8} C34 ${i*4+8} 46 ${32-i*4} 80 ${32-i*4}`} stroke="currentColor" strokeWidth="2.6" pathLength="1"
                style={{animationDelay: (1390 + i*30) + "ms"}} />)}
          </svg>end</span></span>
          <span className="title-line title-developer" lang="en"><span>Developer</span></span>
        </h1>
        <p className="hero-copy">{site.intro}</p>
        <a href="#projects" className="jump" onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const work = document.getElementById("projects")!;
          work.focus({ preventScroll: true });
          work.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
        }}>대표 프로젝트 보기 <ArrowDown size={18} aria-hidden /></a>
      </div>
      <CodeMark />
    </section>
    <section className="collection" id="projects" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="collection-title">
        <h2 id="projects-title">대표 프로젝트<sup aria-hidden>{String(featured.length).padStart(2, "0")}</sup></h2>
      </div>
      {featuredGroups.map(group =>
        <section className="work-group" key={group.id} data-group={group.id} aria-labelledby={group.id + "-label"}>
          <h3 id={group.id + "-label"}>{group.title}{group.id === "company" && <span>유비엔</span>}</h3>
          <ul className="feature-list">
            {group.projects.map(p => <li key={p.slug} className="feature" id={p.slug}>
              <ProjectCard project={p} home />
            </li>)}
          </ul>
        </section>)}
      <Link className="all-work" to="/work" viewTransition>전체 프로젝트 {MENU.length}개 보기 <ArrowRight size={22} aria-hidden /></Link>
    </section>
  </main>;
}

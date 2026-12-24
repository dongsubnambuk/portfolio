import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { Strand } from "../components/strand";
import { projects } from "../data/atlas";
import { projectGroups } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, site.intro);

function FeaturedWork({ project:p }: { project: typeof projects[number] }) {
  const url = "/work/" + p.slug;
  return (
    <article id={p.slug} className="feature">
      <Link to={url} viewTransition className="feature-link">
        <div className="feature-shot">
          <img src={"/art/" + p.slug + ".webp"} alt="" width={887} height={437} loading="lazy"
            style={{ viewTransitionName:"cover-" + p.slug }}/>
        </div>
        <div className="feature-heading">
          <h3>{p.name}</h3>
          <p>{p.description}</p>
          <ArrowUpRight aria-hidden/>
        </div>
      </Link>
      <details>
        <summary>{p.lines.join(" ")}<Plus size={20} aria-hidden/></summary>
        <div className="feature-story">
          <p>{p.decision}</p>
          <Link to={url + "/" + p.note} viewTransition>{p.link} <ArrowUpRight size={17}/></Link>
        </div>
      </details>
    </article>
  );
}

export default function Home(){
  const hero = useRef<HTMLElement>(null);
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

  useEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      gsap.from(".name-line > span", { yPercent:108, rotate:3, stagger:.095, duration:1.06, ease:"expo.out" });
      gsap.from(".sculpture", { scale:.82, rotation:-24, duration:1.55, ease:"expo.out" });
    },hero);
    return () => context.revert();
  },[reduced]);

  return <main className="home" id="main">
    <section className="opening" ref={hero} aria-label="소개">
      <Strand/>
      <div className="intro">
        <h1 tabIndex={-1} aria-label="웹·앱 개발자 서동섭입니다.">
          <span className="name-line"><span>Dongseop</span></span>
          <span className="name-line"><span>Seo<span className="period">.</span></span></span>
        </h1>
        <p className="hero-copy">{site.intro}</p>
      </div>
      <a href="#projects" className="jump" onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const work = document.getElementById("projects")!;
        work.focus({ preventScroll:true });
        work.scrollIntoView({ behavior:reduced ? "instant" : "smooth" });
      }}><span><ArrowDown size={21}/></span>프로젝트 살펴보기</a>
    </section>
    <section className="collection" id="projects" aria-label="프로젝트" tabIndex={-1}>
      <div className="collection-title">
        <h2 lang="en">Work<span className="period">.</span></h2>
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

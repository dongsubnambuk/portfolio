import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { Link } from "react-router";
import { Desk } from "../components/desk";
import { ProjectCard } from "../components/project-card";
import { Rail } from "../components/rail";
import { featuredProjects, MENU } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, site.intro);
const projects = [...featuredProjects, ...MENU.filter(p => !featuredProjects.includes(p))];

export default function Home() {
  return (
    <main id="main" className="home">
      <div className="hero">
        <div className="identity page-width">
          <header>
            <h1 tabIndex={-1}>안녕하세요,<br />개발자 서동섭입니다<span className="cursor" aria-hidden="true" /></h1>
            <p className="hero-copy">{site.intro}</p>
            <div className="socials">
              <a href={site.github} target="_blank" rel="noreferrer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .6a11.6 11.6 0 0 0-3.67 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.52-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.78 2.72 1.27 3.38.97.11-.75.41-1.27.74-1.56-2.57-.29-5.27-1.28-5.27-5.72 0-1.27.45-2.3 1.19-3.11-.12-.29-.51-1.47.12-3.07 0 0 .97-.31 3.19 1.19a11.12 11.12 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.63 1.6.23 2.78.11 3.07a4.48 4.48 0 0 1 1.2 3.11c0 4.46-2.72 5.43-5.3 5.72.42.36.78 1.06.78 2.14v3.19c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .6Z" />
                </svg>GitHub<ArrowUpRight size={16}/><span className="sr"> 새 창</span>
              </a>
              <a href={site.blog} target="_blank" rel="noreferrer"><BookOpen size={19} />블로그<ArrowUpRight size={16}/><span className="sr"> 새 창</span></a>
            </div>
          </header>
          <Desk />
        </div>
      </div>
      <section className="showcase page-width" aria-labelledby="showcase-heading">
        <Rail label="프로젝트" title={<h2 id="showcase-heading">
          <svg width="33" height="29" viewBox="0 0 22 18" aria-hidden shapeRendering="crispEdges">
            <path fill="#152454" d="M1 0h8v1h2v1h9v1h1v4h1v5h-1v5h-1v1H1v-1H0V1h1z"/>
            <path fill="#ffc34d" d="M1 1h8v1h1v1h10v3H3v4H2v4H1z"/>
            <path fill="#fff" d="M4 4h14v2H4z"/>
            <path fill="#ffdc62" d="M4 7h17v4h-1v5H3v-4h1z"/><path fill="#eb9532" d="M3 16h17v1H2v-3h1z"/>
          </svg>프로젝트</h2>}
          action={<Link className="see-all" to="/work" viewTransition>전체 보기<ArrowRight size={17} /></Link>}>
          {projects.map(project => <li key={project.slug}><ProjectCard project={project} compact /></li>)}
        </Rail>
      </section>
    </main>
  );
}

import { useRef, useSyncExternalStore } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { AtlasScroll } from "../components/atlas-scroll";
import { Poster } from "../components/poster";
import { projectUrl, fromIndex, projects } from "../data/atlas";
import { projectGroups } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, site.intro);
const subscribe = () => () => {};

export default function Home() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const selected = mounted ? projects.findIndex(p => p.slug === params.get("project")) : -1;
  const project = projects[selected];
  const touch = useRef<{ x: number; y: number } | null>(null);

  function step(by: number) {
    const next = selected < 0 ? (by > 0 ? 0 : projects.length - 1) : fromIndex(selected + by);
    navigate(projectUrl(next), { preventScrollReset: true, replace: selected >= 0 });
  }

  return (
    <AtlasScroll mounted={mounted} selected={selected}>
      <main id="main" className="home" data-selection={project?.slug ?? "home"}
        onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === "Escape" && project) navigate("/", { preventScrollReset: true });
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchStart={e => {
          const p = e.touches[0];
          touch.current = e.touches.length === 1 ? { x:p.clientX, y:p.clientY } : null;
        }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1);
          touch.current = null;
        }}>
        <Poster selected={selected}/>
        <div className="index-bar">
          <div className="turn-page">
            <button aria-label="이전 프로젝트" onClick={() => step(-1)}><ArrowLeft/></button>
            {project ? <span>{String(selected + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
              : <Link to={projectUrl(0)} preventScrollReset>스크롤<ArrowDown size={16}/></Link>}
            <button aria-label="다음 프로젝트" onClick={() => step(1)}><ArrowRight/></button>
          </div>
          <nav className="dial" aria-label="프로젝트 탐색">
            {projectGroups.map(group =>
              <div key={group.id} data-group={group.id} className="file-group">
                <h2>{group.title.replace(" 프로젝트", "")}
                  {group.id === "company" && <small>유비엔</small>}</h2>
                <div>{group.projects.map(p => {
                  const active = project?.slug === p.slug;
                  return <Link key={p.slug} to={active ? "/work/" + p.slug : "/?project=" + p.slug}
                    replace={!!project && !active} preventScrollReset={!active} viewTransition={active}
                    aria-label={group.title + " " + p.name + (active ? " 자세히 보기" : "")}
                    aria-current={active || undefined}>
                    {p.name}
                  </Link>;
                })}</div>
              </div>
            )}
          </nav>
          <Link className="all-work" to="/work" viewTransition>전체 프로젝트<ArrowUpRight size={19}/></Link>
        </div>
      </main>
    </AtlasScroll>
  );
}

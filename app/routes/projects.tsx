import { useSyncExternalStore } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { LayoutGrid, Rows3 } from "lucide-react";
import { ProjectCard } from "../components/project-card";
import { MENU, projectGroups } from "../data/menu";
import { pageMeta } from "../data/site";

export const meta = () => pageMeta("프로젝트", "회사·개인·팀 프로젝트에서 맡은 역할과 기여 범위를 정리했습니다.");

// 정적 HTML에는 전체 목록이 있다. 첫 렌더를 맞춘 뒤 공유 주소의 선택을 적용한다.
const subscribe = () => () => {};
const sections = [
  { id: "company", title: "회사 프로젝트", projects: MENU.filter(p => p.groupId === "company") },
  { id: "independent", title: "개인·팀 프로젝트", projects: MENU.filter(p => p.groupId !== "company") },
];

export default function Projects() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [params] = useSearchParams();
  const reduced = useReducedMotion();
  const list = hydrated && params.get("view") === "list";
  const selected = hydrated ? projectGroups.find(g => g.id === params.get("group")) : undefined;
  const visible = selected ? [selected] : sections;
  function url(group?: string, rows = list) {
    const q = new URLSearchParams();
    if (group) q.set("group", group);
    if (rows) q.set("view", "list");
    return "/work" + (q.size ? "?" + q : "");
  }

  return (
    <main id="main" className="directory page-width" data-layout={list ? "list" : "grid"}>
      <header className="page-heading">
        <h1 tabIndex={-1}>프로젝트</h1>
        <div className="filters">
          <nav aria-label="프로젝트 구분">
            {[{id: "", title: "전체", projects: MENU}, ...projectGroups].map(({id, title, projects}) =>
              <Link key={id} to={url(id)} preventScrollReset aria-current={id === (selected?.id ?? "") ? "true" : undefined}>
                {title.replace(" 프로젝트", "")}<small>{projects.length}</small>
              </Link>)}
          </nav>
          <nav className="views" aria-label="보기 방식">
            <Link to={url(selected?.id, false)} preventScrollReset aria-label="그림 보기" aria-current={!list || undefined}><LayoutGrid size={19} /></Link>
            <Link to={url(selected?.id, true)} preventScrollReset aria-label="목록 보기" aria-current={list || undefined}><Rows3 size={19} /></Link>
          </nav>
        </div>
      </header>
      {visible.map(({ id, title, projects }) => (
        <section key={id} className="project-section" data-group={id} aria-labelledby={id + "-title"}>
          <h2 id={id + "-title"}>{title}{id === "company" && <span>유비엔</span>}</h2>
          <ul className="project-list">
            {projects.map(project => (
              <motion.li layout={!reduced && "position"} transition={{ duration: .32, ease: [.2,.8,.2,1] }}
                key={project.slug} id={projectGroups.find(g => g.projects[0] === project)?.id}>
                <ProjectCard project={project} showGroup={id === "independent"} />
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

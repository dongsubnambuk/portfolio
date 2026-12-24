import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import type { MENU } from "../data/menu";

export type Entry = typeof MENU[number];

export function ProjectCard({ project: p, showGroup }: { project: Entry; showGroup: boolean }) {
  return (
    <Link className="project-card" to={"/work/" + p.slug} viewTransition>
      <div className="cover">
        <img style={{ viewTransitionName:"cover-" + p.slug }} src={"/art/" + p.slug + ".webp"} alt="" width="887" height="437" loading="lazy" draggable={false} />
      </div>
      <div className="card-name"><h3>{p.name}</h3>{showGroup && <span>{p.groupTitle}</span>}<ArrowUpRight size={21} /></div>
      <p className="project-description">{p.description}</p>
      <dl className="card-facts">
        <div><dt>역할</dt><dd>{p.role}</dd></div>
        <div><dt>기여</dt><dd>{p.scope}</dd></div>
      </dl>
    </Link>
  );
}

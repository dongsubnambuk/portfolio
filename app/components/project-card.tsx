import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import type { MENU } from "../data/menu";

export type Entry = typeof MENU[number];

export function ProjectCard({ project: p, compact = false }: { project: Entry; compact?: boolean }) {
  const Title = compact ? "h3" : "h2";
  return (
    <Link className="project-card" to={"/work/" + p.slug} viewTransition>
      <div className="cover">
        <img src={"/art/" + p.slug + ".webp"} alt="" width="1024" height="508" loading="lazy" draggable={false} />
      </div>
      <div className="card-name"><Title>{p.name}</Title><span>{p.groupTitle}</span><ArrowUpRight size={21} /></div>
      <p className="project-description">{p.description}</p>
      {!compact && <dl className="card-facts">
        <div><dt>역할</dt><dd>{p.role}</dd></div>
        <div><dt>기여</dt><dd>{p.scope}</dd></div>
      </dl>}
    </Link>
  );
}

import { Link, useLocation } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { stories } from "../data/atlas";
import type { MENU } from "../data/menu";

export type Entry = typeof MENU[number];

export function ProjectCard({ project: p, home = false }: { project: Entry; home?: boolean }) {
  const { search } = useLocation();
  const Title = home ? "h4" : "h3";
  return (
    <Link className={home ? "feature-link" : "project-card"} to={"/work/" + p.slug}
      state={{ from: home ? "/#" + p.slug : "/work" + search }} viewTransition>
      <div className="cover">
        <img style={{ viewTransitionName:"cover-" + p.slug }} src={import.meta.env.BASE_URL + "art/" + p.slug + ".webp"} alt="" width="887" height="437" loading="lazy" draggable={false} />
      </div>
      <div className="card-name">
        <Title style={{viewTransitionName:"project-" + p.slug}}>{p.name}</Title>
        <ArrowUpRight size={21} aria-hidden />
      </div>
      <p className="project-description">{p.description}</p>
      <p className="card-story">{stories[p.slug].headline}</p>
    </Link>
  );
}

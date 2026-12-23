import type { Route } from "./+types/work";
import { NotFound } from "../components/not-found";
import { ProjectView } from "../components/project-view";
import { findProject, pageMeta } from "../data/site";

export function meta({ params }: Route.MetaArgs) {
  const p = findProject(params.slug);
  return p ? pageMeta(p.name, p.service) : pageMeta("없는 페이지", "주소를 다시 확인해 주세요.");
}

export default function Work({ params }: Route.ComponentProps) {
  const project = findProject(params.slug);
  return project ? <ProjectView project={project} /> : <NotFound />;
}

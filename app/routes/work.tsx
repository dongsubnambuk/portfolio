import type { Route } from "./+types/work";
import { NotFound } from "../components/not-found";
import { WorkView } from "../components/work-view";
import { viewsOf } from "../data/menu";
import { findNote, findProject, pageMeta } from "../data/site";

const find = ({ slug, view }: { slug: string; view?: string }) => {
  const project = findProject(slug);
  return project && (!view || viewsOf(slug).some((v) => v.id === view)) ? project : undefined;
};

export function meta({ params }: Route.MetaArgs) {
  const p = find(params);
  if (!p) return pageMeta("없는 페이지", "주소를 다시 확인해 주세요.");
  const n = findNote(params.view);
  if (n) return pageMeta(n.title, n.story[0]);
  const v = viewsOf(p.slug).find((x) => x.id === params.view);
  return pageMeta(v ? `${p.name} ${v.name}` : p.name, p.service);
}

export default function Work({ params }: Route.ComponentProps) {
  return find(params) ? <WorkView key={params.slug} slug={params.slug} view={params.view} /> : <NotFound />;
}

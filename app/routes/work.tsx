import type { Route } from "./+types/work";
import { CaseView } from "../components/case-view";
import { NotFound } from "../components/not-found";
import { WorkView } from "../components/work-view";
import { stories } from "../data/atlas";
import { legacyTryProjects } from "../data/menu";
import { findNote, findProject, pageMeta } from "../data/site";

const find = ({ slug, view }: { slug: string; view?: string }) => {
  const project = findProject(slug);
  if (!project) return;
  const note = findNote(view);
  if (view && note?.project !== slug && !(view === "try" && legacyTryProjects.includes(slug))) return;
  return { project, note };
};

export function meta({ params }: Route.MetaArgs) {
  const match = find(params);
  if (!match) return pageMeta("없는 페이지", "주소를 다시 확인해 주세요.");
  const { project, note } = match;
  if (!note) return pageMeta(project.name, project.description);
  return pageMeta(note.title, "summary" in note ? note.summary.problem : note.story[0]);
}

export default function Work({ params }: Route.ComponentProps) {
  const match = find(params);
  if (!match) return <NotFound />;
  const { project, note } = match;
  // Previously shared summary links should open the same complete story.
  if (note && !("summary" in note && note.slug === stories[project.slug].note)) {
    return <CaseView project={project} note={note} />;
  }
  return <WorkView key={project.slug} slug={project.slug} />;
}

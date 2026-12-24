import { findProject, notesOf } from "./site";

const groups = [
  { id: "company", title: "회사 프로젝트", entries: [
    { slug: "farmtalk", lead: "release" },
    { slug: "diary", lead: "calendar" },
  ] },
  { id: "personal", title: "개인 프로젝트", entries: [
    { slug: "dallimo", lead: "ranking" },
  ] },
  { id: "team", title: "팀 프로젝트", entries: [
    { slug: "reload", lead: "recognition" },
    { slug: "memme", lead: "share" },
    { slug: "haeum", lead: "health" },
    { slug: "eventory", lead: "hashtag" },
    { slug: "nutrition", lead: "review" },
  ] },
];

export const projectGroups = groups.map(({ entries, ...group }) => ({
  ...group,
  projects: entries.map(({ slug, lead }) => ({ ...findProject(slug)!, lead, groupId: group.id, groupTitle: group.title })),
}));

export const MENU = projectGroups.flatMap((group) => group.projects);

export const featuredGroups = projectGroups.filter(group => group.id !== "team");
export const featured = featuredGroups.flatMap(group => group.projects);

/** 예전 체험 주소에서도 프로젝트 설명을 볼 수 있게 남긴다. */
export const legacyTryProjects = ["dallimo", "haeum", "reload"];

/** 프로젝트 화면의 목록. 내세울 문제가 맨 앞에 온다. */
export function casesOf(slug: string) {
  const lead = MENU.find((m) => m.slug === slug)!.lead;
  const order = [lead, "toggle", "motor", "speech"];
  const at = (s: string) => (order.indexOf(s) + 9) % 9;
  return notesOf(slug).sort((a, b) => at(a.slug) - at(b.slug));
}

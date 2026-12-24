import raw from "./site-data.json";

export type Shot = { file: string; alt: string; caption: string; frame?: "raw" | "device" | "plain" | "tablet" };
export type Benchmark = {
  caption: string;
  unit: string;
  rows: { label: string; before: number; after: number }[];
  method: string;
};
export type Project = {
  slug: string;
  name: string;
  context: string;
  role: string;
  scope: string;
  period?: string;
  team?: string;
  contribution: { area: string; ownership: string; detail: string }[];
  service: string;
  description: string;
  tools: string[];
  images: Shot[];
  links: { text: string; href: string }[];
  benchmark?: Benchmark;
};
type NoteHeading = {
  slug: string;
  project: string;
  title: string;
  topic: string;
};

export type SummaryNote = NoteHeading & {
  summary: { problem: string; work: string; result: string };
};

export type DetailedNote = NoteHeading & {
  code?: string;
  /** 문제, 원인, 해결 */
  story: [string, string, string];
  result?: string;
  chapters: { title: string; body: string[] }[];
  /** 비교한 방법과 고르거나 뺀 이유. 실제로 비교한 기록이 있을 때만 넣는다. */
  ways?: { name: string; why: string; pick?: boolean }[];
  /** 고친 뒤 확인한 것 */
  checked?: string[];
  /** 아직 남은 점 */
  left?: string;
};

export type Note = SummaryNote | DetailedNote;

export const site = raw as unknown as {
  name: string;
  title: string;
  github: string;
  blog: string;
  awards: [string, string, string][];
  papers: [string, string, string][];
  intro: string;
  projects: Project[];
  notes: Note[];
  profile: [string, string][];
};

export const findProject = (slug?: string) => site.projects.find((p) => p.slug === slug);
export const findNote = (slug?: string) => site.notes.find((n) => n.slug === slug);
export const notesOf = (slug: string) => site.notes.filter((n) => n.project === slug);

export function pageMeta(title?: string, description = site.intro) {
  const full = title ? `${title} · ${site.name}` : site.title;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "ko_KR" },
  ];
}

// 달리모 캡처의 인물, 기록, 인원수는 저장소 README에 적힌 가상 데이터다.
export const sampleNotes: Record<string, string> = {
  dallimo: "화면 속 이름과 기록, 인원수는 예시 데이터입니다.",
  eventory: "공개된 코드를 실행해 캡처한 화면입니다.",
};

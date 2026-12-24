import { expect, it } from "vitest";
import { projects } from "../app/data/atlas";
import { searchProjects } from "../app/data/search";
import { featured, MENU, projectGroups } from "../app/data/menu";
import { site } from "../app/data/site";

it("홈 대표작과 검색 결과는 실제 본문에 연결된다", () => {
  expect(featured.map(p => p.slug)).toEqual(["farmtalk", "diary", "dallimo"]);
  expect(searchProjects(" 4 01 ")[0]).toMatchObject({href: "/work/diary#refresh", description: expect.stringContaining("401")});
  expect(searchProjects("원격제어")[0].href).toBe("/work/farmtalk#motor");
  expect(searchProjects("스트리밍")[0].href).toBe("/work/farmtalk#speech");
  expect(searchProjects("gps").map(item => item.href)).toEqual(["/work/dallimo#course"]);
  expect(searchProjects("달리모")[0].href).toBe("/work/dallimo");
  expect(searchProjects("유비엔").map(r => r.title)).toEqual(["팜톡톡","영농일지"]);
  expect(searchProjects("없는검색결과")).toHaveLength(0);
});

it("모든 프로젝트와 해당 개발 사례가 연결된다", () => {
  expect(projects).toHaveLength(site.projects.length);
  expect(new Set(projects.map(p => p.slug))).toEqual(new Set(site.projects.map(p => p.slug)));
  for (const project of projects) {
    if ("chapters" in project) {
      const ids = project.chapters.map(c => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toEqual(expect.arrayContaining(project.slug === "farmtalk"
        ? ["release", "alerts", "motor", "speech", "global"]
        : ["embed", "refresh", "voice", "calendar", "feed", "export"]));
      for (const chapter of project.chapters) {
        expect(chapter.headline && chapter.topic && chapter.context).toBeTruthy();
        expect(chapter.steps.length).toBeGreaterThan(0);
        for (const [label, detail] of chapter.steps) expect(label && detail).toBeTruthy();
      }
      continue;
    }
    const story = project.story;
    expect(story.headline.trim().length > 0).toBe(true);
    expect(site.notes.some(n => n.project === project.slug && n.slug === story.note)).toBe(true);
    for (const part of [story.topic, story.problem, story.cause, story.strategy]) {
      expect(part.trim()).not.toBe("");
    }
    expect(story.steps.length).toBeGreaterThan(0);
    expect(new Set(story.steps.map(([label]) => label)).size).toBe(story.steps.length);
    for (const [label, detail] of story.steps) {
      expect(label.trim() && detail.trim()).toBeTruthy();
    }
    expect(story.results.length).toBeGreaterThan(0);
    for (const row of story.comparison ?? []) {
      expect(row.every(cell => cell.trim().length > 0)).toBe(true);
    }
  }
});

it("홈의 첫 묶음에 회사 프로젝트를 모으고 목록과 같은 순서로 탐색한다", () => {
  expect(projects.slice(0, 2).map(p => p.slug)).toEqual(["farmtalk", "diary"]);
  expect(projects.map(p => p.slug)).toEqual(MENU.map(p => p.slug));
});

it("모든 노트가 실제 프로젝트와 이어진다", () => {
  expect([site.projects.length, site.notes.length]).toEqual([8, 20]);
  for (const n of site.notes) expect(site.projects.some((p) => p.slug === n.project)).toBe(true);
});

it("모든 프로젝트에 역할과 담당 범위가 있다", () => {
  for (const project of site.projects) {
    expect(project.role).toBeTruthy();
    expect(project.scope).toBeTruthy();
    expect(project.contribution.length).toBeGreaterThan(0);
    for (const area of project.contribution) {
      expect(area.area && area.ownership && area.detail).toBeTruthy();
    }
  }
});

it("공개 회사 프로젝트에는 원본 캡처와 내부 사례 본문이 없다", () => {
  const company = projectGroups.find(({ id }) => id === "company")!;
  for (const project of company.projects) {
    expect(project.images).toEqual([]);
    for (const note of site.notes.filter(({ project: slug }) => slug === project.slug)) {
      expect(Object.keys(note).sort()).toEqual(["project", "slug", "summary", "title", "topic"]);
    }
  }
});

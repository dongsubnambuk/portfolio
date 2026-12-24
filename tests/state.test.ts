import { expect, it } from "vitest";
import { projects } from "../app/data/atlas";
import { MENU, projectGroups } from "../app/data/menu";
import { site } from "../app/data/site";

it("홈의 모든 프로젝트와 해당 개발 사례가 연결된다", () => {
  expect(projects).toHaveLength(site.projects.length);
  expect(new Set(projects.map(p => p.slug))).toEqual(new Set(site.projects.map(p => p.slug)));
  for (const project of projects) {
    expect(project.headline.trim().length > 0).toBe(true);
    expect(site.notes.some(n => n.project === project.slug && n.slug === project.note)).toBe(true);
    for (const part of [project.topic, project.problem, project.cause, project.strategy]) {
      expect(part.trim()).not.toBe("");
    }
    expect(project.steps.length).toBeGreaterThan(0);
    expect(new Set(project.steps.map(([label]) => label)).size).toBe(project.steps.length);
    for (const [label, detail] of project.steps) {
      expect(label.trim() && detail.trim()).toBeTruthy();
    }
    expect(project.results.length).toBeGreaterThan(0);
    for (const row of project.comparison ?? []) {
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

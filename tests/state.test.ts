import { describe, expect, it } from "vitest";
import { site } from "../app/data/site";
import { demoReducer, initialDemos, myRank, pagesFor, type DemoAction, type DemoState } from "../app/demos/state";

const play = (...actions: DemoAction[]): DemoState => actions.reduce(demoReducer, initialDemos());

describe("동작 예시", () => {
  it("달리모: 빠른 기록만 최고 기록을 바꾼다", () => {
    expect(myRank(initialDemos().dallimo.best)).toBe(3);
    const fast = play({ type: "run", seconds: 548 });
    expect([fast.dallimo.best, myRank(fast.dallimo.best)]).toEqual([548, 2]);
    const slow = demoReducer(fast, { type: "run", seconds: 640 });
    expect(slow.dallimo).toEqual({ best: 548, last: 640, improved: false });
  });
  it("팜톡톡: 계정별은 함께, 기기별은 따로 바뀐다", () => {
    expect(play({ type: "toggle", device: 0 }).farmtalk.on).toEqual([false, false]);
    expect(play({ type: "mode", mode: "device" }, { type: "toggle", device: 0 }).farmtalk.on).toEqual([false, true]);
    expect(play({ type: "mode", mode: "device" }, { type: "toggle", device: 0 }, { type: "mode", mode: "account" }).farmtalk.on).toEqual([false, false]);
  });
  it("영농일지: 50건마다 한 번 조회한다", () => {
    expect([50, 51, 251, 501].map(pagesFor)).toEqual([1, 2, 6, 11]);
  });
  it("새로고침: 고친 품목이 목록에 담긴다", () => {
    expect(play({ type: "basket" }).reload.basket).toBe("플라스틱");
    expect(play({ type: "item", item: "유리" }, { type: "basket" }).reload.basket).toBe("유리");
  });
  it("우리동네영양사: 두 알림의 경로가 다르고 다시 열어도 읽음은 한 번만 센다", () => {
    const meal = play({ type: "open", notice: 0 }, { type: "open", notice: 0 });
    expect(meal.nutrition.screen).toBe("menu");
    expect(meal.nutrition.read.filter((r) => !r)).toHaveLength(1);
    expect(play({ type: "open", notice: 1 }).nutrition.screen).toBe("review");
  });
  it("맴매: 앱이 꺼져 있어도 링크만 남고 열어서 저장한다", () => {
    expect(play({ type: "share", kind: "url" }).memme).toEqual({ kind: "url", app: "off", saved: false });
    expect(play({ type: "share", kind: "url" }, { type: "launch" }, { type: "save" }).memme.saved).toBe(true);
    expect(play({ type: "share", kind: "text" }, { type: "launch" }, { type: "save" }).memme.saved).toBe(false);
  });
  it("하음: 부위마다 강도를 따로 기록한다", () => {
    const s = play({ type: "part", id: "a" }, { type: "level", level: 4 }, { type: "part", id: "b" });
    expect(s.haeum.parts).toEqual({ a: 4, b: 2 });
    expect(demoReducer(s, { type: "part", id: "b" }).haeum).toMatchObject({ parts: { a: 4 }, last: "a" });
  });
  it("이벤토리: 중복을 빼고 10개까지 받는다", () => {
    expect(play({ type: "tag", tag: "#축제" }, { type: "tag", tag: "축제 " }).eventory.tags).toEqual(["축제"]);
    expect(play(...Array.from({ length: 12 }, (_, i): DemoAction => ({ type: "tag", tag: `t${i}` }))).eventory.tags).toHaveLength(10);
  });
  it("초기화는 해당 예시에만 적용된다", () => {
    const s = play({ type: "run", seconds: 548 }, { type: "count", count: 501 }, { type: "reset", slug: "diary" });
    expect(s.diary.count).toBe(50);
    expect(s.dallimo.best).toBe(548);
  });
});

it("모든 노트가 실제 프로젝트와 이어진다", () => {
  expect([site.projects.length, site.notes.length]).toEqual([8, 19]);
  for (const n of site.notes) expect(site.projects.some((p) => p.slug === n.project)).toBe(true);
});

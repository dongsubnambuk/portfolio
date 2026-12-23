// 동작 예시의 상태. 값은 모두 가상이며 화면과 분리해 테스트한다.

export type Item = "플라스틱" | "유리";
export type DemoState = {
  dallimo: { best: number; last: number | null; improved: boolean };
  memme: { kind: "url" | "text" | null; app: "off" | "on"; saved: boolean };
  haeum: { view: "front" | "back"; parts: Record<string, number>; last: string | null };
  eventory: { tags: string[] };
  farmtalk: { mode: "account" | "device"; on: [boolean, boolean] };
  diary: { count: number };
  reload: { item: Item; basket: Item | null };
  nutrition: {
    read: [boolean, boolean];
    screen: "none" | "menu" | "review";
    from: "meal" | "review" | null;
    dish: string;
    rating: number;
    text: string;
    done: boolean;
  };
};
export type DemoSlug = keyof DemoState;

export type DemoAction =
  | { type: "reset"; slug: DemoSlug }
  | { type: "run"; seconds: number }
  | { type: "share"; kind: "url" | "text" }
  | { type: "launch" }
  | { type: "save" }
  | { type: "view"; view: "front" | "back" }
  | { type: "part"; id: string }
  | { type: "level"; level: number }
  | { type: "tag"; tag: string }
  | { type: "untag"; tag: string }
  | { type: "mode"; mode: "account" | "device" }
  | { type: "toggle"; device: 0 | 1 }
  | { type: "count"; count: number }
  | { type: "item"; item: Item }
  | { type: "basket" }
  | { type: "open"; notice: 0 | 1 }
  | { type: "dish"; dish: string }
  | { type: "rate"; rating: number }
  | { type: "text"; text: string }
  | { type: "submit" };

export const TODAY_DISH = "참치김밥";
export const DISHES = [TODAY_DISH, "주먹밥", "떡볶이"];

export const initialDemos = (): DemoState => ({
  dallimo: { best: 613, last: null, improved: false },
  memme: { kind: null, app: "off", saved: false },
  haeum: { view: "front", parts: {}, last: null },
  eventory: { tags: [] },
  farmtalk: { mode: "account", on: [true, true] },
  diary: { count: 50 },
  reload: { item: "플라스틱", basket: null },
  nutrition: { read: [false, false], screen: "none", from: null, dish: TODAY_DISH, rating: 0, text: "", done: false },
});

export const MAX_TAGS = 10;
const PAGE_SIZE = 50;
export const pagesFor = (count: number) => Math.ceil(count / PAGE_SIZE);
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const RIVALS = [
  { name: "러너 A", seconds: 518 },
  { name: "러너 B", seconds: 575 },
];
export const standings = (best: number) =>
  [...RIVALS, { name: "나", seconds: best }].sort((a, b) => a.seconds - b.seconds);
export const myRank = (best: number) => standings(best).findIndex((r) => r.name === "나") + 1;

export function demoReducer(s: DemoState, a: DemoAction): DemoState {
  switch (a.type) {
    case "reset":
      return { ...s, [a.slug]: initialDemos()[a.slug] };
    case "run":
      return {
        ...s,
        dallimo: { best: Math.min(s.dallimo.best, a.seconds), last: a.seconds, improved: a.seconds < s.dallimo.best },
      };
    case "share":
      return { ...s, memme: { kind: a.kind, app: "off", saved: false } };
    case "launch":
      return { ...s, memme: { ...s.memme, app: "on" } };
    case "save":
      return { ...s, memme: { ...s.memme, saved: s.memme.kind === "url" } };
    case "view":
      return { ...s, haeum: { ...s.haeum, view: a.view } };
    case "part": {
      const { [a.id]: had, ...rest } = s.haeum.parts;
      return had
        ? { ...s, haeum: { ...s.haeum, parts: rest, last: Object.keys(rest).at(-1) ?? null } }
        : { ...s, haeum: { ...s.haeum, parts: { ...rest, [a.id]: 2 }, last: a.id } };
    }
    case "level":
      return s.haeum.last ? { ...s, haeum: { ...s.haeum, parts: { ...s.haeum.parts, [s.haeum.last]: a.level } } } : s;
    case "tag": {
      const tag = a.tag.trim().replace(/^#/, "");
      const { tags } = s.eventory;
      return !tag || tags.includes(tag) || tags.length >= MAX_TAGS ? s : { ...s, eventory: { tags: [...tags, tag] } };
    }
    case "untag":
      return { ...s, eventory: { tags: s.eventory.tags.filter((t) => t !== a.tag) } };
    case "mode": {
      if (a.mode === s.farmtalk.mode) return s;
      const [phone] = s.farmtalk.on;
      // 계정별 설정은 값이 하나뿐이므로 휴대폰 값을 두 기기에 맞춘다.
      return { ...s, farmtalk: { mode: a.mode, on: a.mode === "account" ? [phone, phone] : s.farmtalk.on } };
    }
    case "toggle": {
      const next = !s.farmtalk.on[a.device];
      const on: [boolean, boolean] = s.farmtalk.mode === "account" ? [next, next] : [...s.farmtalk.on];
      on[a.device] = next;
      return { ...s, farmtalk: { ...s.farmtalk, on } };
    }
    case "count":
      return { ...s, diary: { count: a.count } };
    case "item":
      return { ...s, reload: { item: a.item, basket: null } };
    case "basket":
      return { ...s, reload: { ...s.reload, basket: s.reload.item } };
    case "open": {
      const read: [boolean, boolean] = [...s.nutrition.read];
      read[a.notice] = true;
      return {
        ...s,
        nutrition: {
          ...initialDemos().nutrition,
          read,
          screen: a.notice === 0 ? "menu" : "review",
          from: a.notice === 0 ? "meal" : "review",
        },
      };
    }
    case "dish":
      return { ...s, nutrition: { ...s.nutrition, screen: "review", dish: a.dish } };
    case "rate":
      return { ...s, nutrition: { ...s.nutrition, rating: a.rating, done: false } };
    case "text":
      return { ...s, nutrition: { ...s.nutrition, text: a.text, done: false } };
    case "submit":
      return { ...s, nutrition: { ...s.nutrition, done: s.nutrition.rating > 0 } };
  }
}

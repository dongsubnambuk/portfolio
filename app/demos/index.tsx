import { lazy, Suspense, useRef } from "react";
import { useDemos } from "./context";
import { initialDemos, type DemoSlug } from "./state";

const views = {
  dallimo: lazy(() => import("./dallimo")),
  memme: lazy(() => import("./memme")),
  haeum: lazy(() => import("./haeum")),
  eventory: lazy(() => import("./eventory")),
  farmtalk: lazy(() => import("./farmtalk")),
  reload: lazy(() => import("./reload")),
  nutrition: lazy(() => import("./nutrition")),
};

/** 앱의 규칙을 옮겨 온 작은 예시. */
export function Demo({ slug, question }: { slug: DemoSlug; question: string }) {
  const { state, send } = useDemos();
  const title = useRef<HTMLDivElement>(null);
  const View = views[slug as keyof typeof views];
  // 바꾼 것이 있을 때만 되돌리기 버튼을 보여 준다.
  const changed = JSON.stringify(state[slug]) !== JSON.stringify(initialDemos()[slug]);
  return (
    <section className="lab" aria-label={question}>
      <div className="ask" ref={title} tabIndex={-1}>
        <p>{question}</p>
        <small>앱의 규칙을 옮긴 예시입니다. 데이터는 가상입니다.</small>
      </div>
      <Suspense fallback={<div className="view" />}><View /></Suspense>
      {changed && <button className="reset" onClick={() => { send({ type: "reset", slug }); title.current?.focus({ preventScroll: true }); }}>처음으로</button>}
    </section>
  );
}

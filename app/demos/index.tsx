import { lazy, Suspense, useRef } from "react";
import { useDemos } from "./context";
import { initialDemos, type DemoSlug } from "./state";

const views = {
  dallimo: lazy(() => import("./dallimo")),
  memme: lazy(() => import("./memme")),
  haeum: lazy(() => import("./haeum")),
  eventory: lazy(() => import("./eventory")),
  farmtalk: lazy(() => import("./farmtalk")),
  diary: lazy(() => import("./diary")),
  reload: lazy(() => import("./reload")),
  nutrition: lazy(() => import("./nutrition")),
};

export function Demo({ slug, question }: { slug: DemoSlug; question: string }) {
  const { state, send } = useDemos();
  const title = useRef<HTMLHeadingElement>(null);
  // 바꾼 것이 있을 때만 되돌리기 버튼을 보여 준다.
  const changed = JSON.stringify(state[slug]) !== JSON.stringify(initialDemos()[slug]);
  const View = views[slug];
  return (
    <section className="zone lab" aria-labelledby="demo-title">
      <header>
        <p>동작 예시, 가상 데이터</p>
        <h2 id="demo-title" ref={title} tabIndex={-1}>{question}</h2>
      </header>
      <Suspense fallback={<div className="view" />}>
        <View />
      </Suspense>
      {changed && <button className="reset" onClick={() => { send({ type: "reset", slug }); title.current?.focus({ preventScroll: true }); }}>처음으로</button>}
    </section>
  );
}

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

/** 앱의 규칙을 옮겨 온 작은 예시. titled면 질문을 큰 제목으로 쓴다. */
export function Demo({ slug, question, titled }: { slug: DemoSlug; question: string; titled?: boolean }) {
  const { state, send } = useDemos();
  const title = useRef<HTMLDivElement>(null);
  const View = views[slug as keyof typeof views];
  // 바꾼 것이 있을 때만 되돌리기 버튼을 보여 준다.
  const changed = JSON.stringify(state[slug]) !== JSON.stringify(initialDemos()[slug]);
  return (
    <section className="lab" data-titled={titled} aria-label={question}>
      <div className="ask" ref={title} tabIndex={-1}>
        {titled ? <h2>{question}</h2> : <p>{question}</p>}
        <small>동작 예시, 가상 데이터</small>
      </div>
      <Suspense fallback={<div className="view" />}><View /></Suspense>
      {changed && <button className="reset" onClick={() => { send({ type: "reset", slug }); title.current?.focus({ preventScroll: true }); }}>처음으로</button>}
    </section>
  );
}

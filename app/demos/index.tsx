import { lazy, Suspense } from "react";
import { useDemos } from "./context";
import type { DemoSlug } from "./state";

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
  const { send } = useDemos();
  const View = views[slug];
  return (
    <section className="zone lab" aria-labelledby="demo-title">
      <header>
        <p>동작 예시, 가상 데이터</p>
        <h2 id="demo-title">{question}</h2>
      </header>
      <Suspense fallback={<div className="view" />}>
        <View />
      </Suspense>
      <button className="reset" onClick={() => send({ type: "reset", slug })}>처음으로</button>
    </section>
  );
}

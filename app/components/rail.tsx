import { useEffect, useState, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";

export function Rail({ title, action, children, label }: {
  title: ReactNode; action?: ReactNode; children: ReactNode; label: string;
}) {
  const reduce = useReducedMotion();
  const [ref, api] = useEmblaCarousel({ align: "start", duration: reduce ? 0 : 26, skipSnaps: false });
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    if (!api) return;
    const sync = () => setEdges({ start: !api.canScrollPrev(), end: !api.canScrollNext() });
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);

  return <>
    <header className="rail-header">
      <div>{title}</div>
      {action}
      {!(edges.start && edges.end) && <div className="rail-controls">
        <button aria-label={"이전 " + label} disabled={edges.start} onClick={() => api?.scrollPrev()}><ArrowLeft /></button>
        <button aria-label={"다음 " + label} disabled={edges.end} onClick={() => api?.scrollNext()}><ArrowRight /></button>
      </div>}
    </header>
    <div className="rail" ref={ref}>
      <ul className="track">{children}</ul>
    </div>
  </>;
}

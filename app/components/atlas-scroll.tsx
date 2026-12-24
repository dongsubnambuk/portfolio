import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { projectUrl, projects } from "../data/atlas";

export function AtlasScroll({ mounted, selected, children }: {
  mounted: boolean;
  selected: number;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const viewport = useRef<HTMLDivElement>(null);
  const stops = useRef<HTMLDivElement>(null);
  const current = useRef<number | null>(null);

  // 주소로 들어오거나 표식을 고를 때만 위치를 옮긴다. 스크롤 중에는 관성을 유지한다.
  useLayoutEffect(() => {
    const track = stops.current;
    if (!track) return;
    // 작은 화면에서 아래쪽 프로젝트 이름을 눌러도 새 제목부터 보여 준다.
    viewport.current?.scrollTo({ top: 0, behavior: "instant" });
    if (current.current === selected) return;
    current.current = selected;
    window.scrollTo({ top: (selected + 1) * track.children[0].clientHeight, behavior: "instant" });
  }, [mounted, selected]);

  useEffect(() => {
    const track = stops.current;
    if (!track) return;
    const stride = track.children[0].clientHeight;
    if (!stride) return;
    function syncProject() {
      const index = Math.max(0, Math.min(projects.length, Math.round(window.scrollY / stride))) - 1;
      if (index === current.current) return;
      current.current = index;
      navigate(projectUrl(index), { replace: true, preventScrollReset: true });
    }
    // 일정한 크기의 휠 입력은 연속으로 받아도 트랙패드의 감속 구간은 한 번만 넘긴다.
    let last = -Infinity;
    let previous = 0;
    let distance = 0;
    let movedAt = -Infinity;
    function onWheel(event: WheelEvent) {
      const { deltaX, deltaY, timeStamp } = event;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(deltaX) >= Math.abs(deltaY) || document.querySelector("dialog[open]")) return;
      const pane = viewport.current;
      if (!pane) return;
      if (deltaY < 0 ? pane.scrollTop > 0 : pane.scrollTop + pane.clientHeight < pane.scrollHeight - 1) return;

      const delta = deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stride : 1);
      const gap = timeStamp - last;
      const tick = Math.abs(delta) >= 32 && (event.deltaMode !== 0 || gap >= 40);
      if (gap > 160 || previous * delta < 0 || tick) {
        distance = 0;
        movedAt = -Infinity;
      }
      last = timeStamp;
      const slowing = Math.abs(delta) < Math.abs(previous);
      previous = delta;
      event.preventDefault();
      if (timeStamp - movedAt < 260 || (movedAt !== -Infinity && slowing)) return;
      distance += delta;
      if (Math.abs(distance) < 32) return;
      movedAt = timeStamp;
      const stop = Math.round(window.scrollY / stride) + Math.sign(distance);
      distance = 0;
      window.scrollTo({ top: stop * stride, behavior: "instant" });
    }
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", syncProject, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", syncProject);
    };
  }, [mounted, navigate]);

  return (
    <div className="atlas-track">
      <div ref={viewport} className="atlas-window">{children}</div>
      {mounted && <div ref={stops} className="scroll-stops" aria-hidden="true">
        {projects.map(p => <div key={p.slug} />)}
      </div>}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { findProject } from "../data/site";
import { Device } from "./picture";

const row = findProject("dallimo")!.benchmark!.rows.find((r) => r.label === "내 순위")!;
const shot = findProject("dallimo")!.images.find((i) => i.file === "dallimo/ranking.png")!;
const LANES = [
  { key: "before", label: "고치기 전", ms: row.before, time: "4.18초" },
  { key: "after", label: "고친 뒤", ms: row.after, time: "0.34초" },
];

// 두 조회를 실제로 잰 시간만큼 기다리게 한다. 숫자를 올리지 않고 기다림만 보여 준다.
export function Race() {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState([true, true]);
  const timers = useRef<number[]>([]);

  const start = () => {
    started.current = true;
    timers.current.forEach(clearTimeout);
    setRun((n) => n + 1);
    setDone([false, false]);
    timers.current = LANES.map((l, i) => window.setTimeout(() => setDone((d) => d.map((v, k) => (k === i ? true : v))), l.ms));
  };
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!started.current) start(); } }, { threshold: 0.6 });
    io.observe(root.current!.querySelector(".lanes")!);
    return () => { io.disconnect(); timers.current.forEach(clearTimeout); };
  }, []);

  return (
    <div className="race" ref={root}>
      <div className="race-bar">
        <p>테스트 서버에서 잰 시간(p95) 그대로 재생합니다. 화면 속 이름과 기록은 예시입니다.</p>
        <button className="again" onClick={start} disabled={!done[0]}>{done[0] ? "다시 재생" : "기다리는 중"}</button>
      </div>
      <div className="lanes">
        {LANES.map((l, i) => (
          <section key={l.key} className="lane" data-lane={l.key} data-done={done[i]} aria-label={`${l.label} ${l.time}`}>
            <header>
              <span>{l.label}</span><strong>{l.time}</strong>
              <i className="wait" key={run} style={{ animationDuration: run ? `${l.ms}ms` : "0s" }} aria-hidden="true" />
            </header>
            <div className="peek" aria-hidden="true"><Device shot={shot} width="280px" alt="" /></div>
          </section>
        ))}
      </div>
    </div>
  );
}

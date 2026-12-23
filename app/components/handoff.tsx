import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

// 실제로 AI와 나눠 한 일만 적는다. 대화 원문은 넣지 않는다.
const ROWS = [
  { when: "원인을 찾을 때", ai: "상태값이 들어오는 위치를 찾습니다", me: "코드를 직접 읽고 원인을 판단합니다", to: "/notes/motor", from: "팜톡톡 모터 상태" },
  { when: "코드를 맡길 때", ai: "파일 저장 코드를 씁니다", me: "바꾸면 안 되는 기능을 함께 적어 줍니다", to: "/notes/release", from: "팜톡톡 앱 출시" },
  { when: "결과를 볼 때", ai: "고치기 전후의 시간을 잽니다", me: "바뀐 시간을 숫자로 남기게 합니다", to: "/notes/ranking", from: "달리모 순위 4.2초 → 0.3초" },
];

/** AI가 하는 일 옆에 내가 하는 일이 이어진다. 화면에 들어오면 한 번만 차례로 채워진다. */
export function Handoff() {
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={root} className="handoff" data-seen={seen} aria-labelledby="handoff-title">
      <h2 id="handoff-title">AI에게는 <mark>이렇게 맡깁니다</mark></h2>
      <ol>
        {ROWS.map((x) => (
          <li key={x.when}>
            <div><h3>{x.when}</h3><Link className="more" to={x.to} viewTransition>{x.from}</Link></div>
            <p className="by-ai"><small>AI</small>{x.ai}</p>
            <p className="by-me"><small>서동섭</small>{x.me}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

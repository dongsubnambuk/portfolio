import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

// 실제로 있었던 버그 하나를 순서대로 적는다. 대화 원문과 장비 번호는 넣지 않는다.
const TURNS = [
  { me: true, did: "고치기 전에 원인부터 물었습니다", why: "네 장비의 상태가 따로 움직이는지, 화면만 하나로 묶인 건지 확인하게 했습니다." },
  { me: false, did: "버튼 순서대로 ON과 OFF를 짝지었습니다", why: "테스트 5개를 통과했다고 답했습니다." },
  { me: true, did: "DB에서 장비 번호를 직접 조회했습니다", why: "네 장비의 번호가 모두 달랐습니다. 버튼 순서로 맞춘 건 추측이었습니다." },
  { me: false, did: "장비 번호를 기준으로 다시 고쳤습니다", why: "버튼 순서를 섞어도 맞는지 보는 테스트를 더했습니다." },
];
const HABITS = [
  { did: "고치기 전에 조사만 시킵니다", how: "모터가 멈췄는지 알 방법을 찾을 때 장비를 움직이지 않고 코드와 기록부터 읽게 했습니다. 답을 받을 때마다 근거를 확인하고 안 되는 방법을 하나씩 지웠습니다.", to: "/notes/motor", from: "팜톡톡 모터 상태" },
  { did: "있는 코드부터 쓰게 합니다", how: "Codex가 로그인 갱신 타이머를 새로 만들었습니다. 같은 일을 하는 코드가 이미 있어 새로 만든 쪽을 뺐습니다.", to: "/notes/refresh", from: "영농일지 로그인" },
  { did: "빨라졌다는 말은 재서 확인합니다", how: "같은 데이터로 고치기 전후를 쟀습니다. 측정할 때마다 생기는 차이보다 작으면 개선으로 적지 않았습니다.", to: "/notes/ranking", from: "달리모 순위" },
];
const NAMES = ["A", "B", "C", "D"];
const to = (v: boolean) => (v ? "ON으로" : "OFF로");

/** 고치기 전에는 서버 상태를 다시 받을 때 첫 장비의 상태가 네 장비에 모두 들어간다. */
export function Remote({ more }: { more?: boolean }) {
  const [fixed, setFixed] = useState(false);
  const [on, setOn] = useState([true, true, true, true]);
  const [say, setSay] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reset = (v: boolean) => { clearTimeout(timer.current); setFixed(v); setOn([true, true, true, true]); setSay(""); };
  const press = (i: number, v: boolean) => {
    clearTimeout(timer.current);
    const next = on.map((x, k) => (k === i ? v : x));
    setOn(next);
    setSay(`${NAMES[i]}를 ${v ? "켰습니다" : "껐습니다"}. 서버에서 상태를 다시 받는 중입니다.`);
    timer.current = window.setTimeout(() => {
      if (fixed) { setSay(`${NAMES[i]}만 바뀌고 나머지는 그대로입니다.`); return; }
      const wrong = next.some((x) => x !== next[0]);
      setOn(next.map(() => next[0]));
      setSay(wrong ? (i === 0 ? `A만 ${v ? "켰는데" : "껐는데"} 네 장비가 모두 ${to(v)} 바뀌었습니다.` : `${NAMES[i]}가 다시 ${to(next[0])} 돌아갔습니다. A의 상태를 따라갔기 때문입니다.`) : "네 장비의 상태가 같아 문제가 보이지 않습니다.");
    }, 1100);
  };
  return (
    <div className="remote" role="group" aria-label="원격제어 버그 재현">
      <div className="ver" role="group" aria-label="버전">
        {[false, true].map((v) => <button key={String(v)} aria-pressed={fixed === v} onClick={() => reset(v)}>{v ? "고친 뒤" : "고치기 전"}</button>)}
      </div>
      <ul>
        {NAMES.map((n, i) => (
          <li key={n}>
            <b>장비 {n}</b>
            <span>{[true, false].map((v) => <button key={String(v)} aria-label={`장비 ${n} ${v ? "ON" : "OFF"}`} aria-pressed={on[i] === v} onClick={() => press(i, v)}>{v ? "ON" : "OFF"}</button>)}</span>
          </li>
        ))}
      </ul>
      <p role="status">{say || "당시 버그를 간단히 재현했습니다. 장비 B의 OFF를 눌러 보세요."}</p>
      {more && <Link className="more" to="/notes/toggle" viewTransition>이 문제 자세히 보기</Link>}
    </div>
  );
}

/** 화면에 들어오면 네 단계가 한 번만 차례로 나타난다. */
export function Handoff() {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.6) return;
    setSeen(false);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="handoff" data-seen={seen} aria-labelledby="handoff-title">
      <h2 id="handoff-title">AI가 고친 코드도 <mark>직접 확인합니다</mark></h2>
      <p className="lead">팜톡톡 원격제어에서 OFF를 눌러도 버튼이 다시 ON으로 돌아갔습니다. Codex와 이 버그를 고친 순서입니다.</p>
      <div className="bug" ref={root}>
        <ol className="turns">
          {TURNS.map((t) => <li key={t.did} className={t.me ? "me" : "ai"}><small>{t.me ? "서동섭" : "Codex"}</small><h3>{t.did}</h3><p>{t.why}</p></li>)}
        </ol>
        <Remote more />
      </div>
      <div className="habits">
        {HABITS.map((h) => <div key={h.did}><h3>{h.did}</h3><p>{h.how}</p><Link className="more" to={h.to} viewTransition>{h.from}</Link></div>)}
      </div>
    </section>
  );
}

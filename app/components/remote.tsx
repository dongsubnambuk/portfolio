import { useEffect, useRef, useState } from "react";

const NAMES = ["A", "B", "C", "D"];
const to = (v: boolean) => (v ? "ON으로" : "OFF로");

/** 고치기 전에는 서버 상태를 다시 받을 때 첫 장비의 상태가 네 장비에 모두 들어간다. */
export function Remote() {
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
    </div>
  );
}

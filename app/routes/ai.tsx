import { useState } from "react";
import { Link } from "react-router";
import { Remote } from "../components/remote";
import { pageMeta } from "../data/site";

export const meta = () => pageMeta("AI와 일하는 방식", "AI에게 원인을 찾게 하고 답은 직접 확인합니다. 원격제어 버그 하나를 고친 순서를 그대로 보여 줍니다.");

// 실제로 있었던 버그 하나를 순서대로 적는다. 대화 원문과 장비 번호는 넣지 않는다.
const TURNS = [
  { me: true, did: "고치라고 하기 전에 원인부터 물었습니다", why: "네 장비의 상태가 따로 움직이는지, 화면만 하나로 묶인 건지 확인하게 했습니다." },
  { me: false, did: "버튼 순서만 보고 ON과 OFF를 짝지었습니다", why: "테스트 5개를 통과했다고 답했습니다." },
  { me: true, did: "DB에서 장비 번호를 직접 조회했습니다", why: "네 장비의 번호가 모두 달랐습니다. 버튼 순서로 맞춘 건 추측이었습니다." },
  { me: false, did: "장비 번호를 기준으로 다시 고쳤습니다", why: "버튼 순서를 섞어도 맞는지 보는 테스트를 더했습니다." },
];
const HABITS = [
  { did: "먼저 조사만 시킵니다", how: "모터가 멈췄는지 알 방법을 찾을 때 장비를 움직이지 않고 코드와 기록부터 읽게 했습니다. 답을 받을 때마다 근거를 확인하고 안 되는 방법을 하나씩 지웠습니다.", to: "/work/farmtalk/motor", from: "팜톡톡 모터 상태" },
  { did: "이미 있는 코드를 쓰게 합니다", how: "Codex가 로그인 갱신 타이머를 새로 만들었습니다. 같은 일을 하는 코드가 이미 있어 새로 만든 쪽을 뺐습니다.", to: "/work/diary/refresh", from: "영농일지 로그인" },
  { did: "빨라졌는지는 직접 재 봅니다", how: "같은 데이터로 고치기 전후를 쟀습니다. 측정할 때마다 생기는 차이보다 작으면 개선으로 적지 않았습니다.", to: "/work/dallimo/ranking", from: "달리모 순위" },
];

export default function Ai() {
  const [at, setAt] = useState(0);
  return (
    <main id="main" className="ai">
      <header>
        <h1 tabIndex={-1}>AI에게 맡기고 <mark>결과는 직접 확인합니다</mark></h1>
        <p>팜톡톡 원격제어에서 장비를 꺼도 버튼이 다시 ON으로 돌아갔습니다. Codex와 이 버그를 고친 순서입니다.</p>
      </header>
      <section className="trace" aria-label="버그 하나를 고친 순서">
        <ol className="turns">
          {TURNS.map((t, i) => <li key={t.did}><button aria-expanded={at === i} onClick={() => setAt(i)}><small>{t.me ? "서동섭" : "Codex"}</small><b>{t.did}</b></button><p data-open={at === i}>{t.why}</p></li>)}
        </ol>
        <Remote />
      </section>
      <section className="habits" aria-labelledby="habits">
        <h2 id="habits">맡길 때마다 지키는 세 가지</h2>
        <ul>{HABITS.map((h) => <li key={h.did}><h3>{h.did}</h3><p>{h.how}</p><Link className="more" to={h.to} viewTransition>{h.from} 보기</Link></li>)}</ul>
      </section>
    </main>
  );
}

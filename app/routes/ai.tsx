import { useState } from "react";
import { Link } from "react-router";
import { pageMeta } from "../data/site";

export const meta = () => pageMeta("AI와 일하는 방식", "AI와 원격제어 화면을 점검한 과정과 검증 기준을 정리했습니다.");

const TURNS = [
  { me: true, did: "문제가 생기는 조건부터 확인했습니다", why: "어떤 동작 뒤에 화면 표시가 어긋나는지 먼저 정리했습니다." },
  { me: false, did: "AI가 첫 수정안을 제안했습니다", why: "AI는 화면에 나타난 패턴을 기준으로 변경안을 제시했습니다." },
  { me: true, did: "수정안의 전제를 직접 확인했습니다", why: "수정안이 가정한 동작과 실제 동작 사이에 차이가 있었습니다." },
  { me: false, did: "확인한 조건을 바탕으로 수정했습니다", why: "여러 장비를 함께 표시하는 경우도 검증 범위에 넣었습니다." },
];
const HABITS = [
  { did: "수정 전에 근거를 봅니다", how: "원인을 추정할 때 확인된 사실과 가정을 나눠 봅니다.", to: "/work/farmtalk/motor", from: "팜톡톡 상태 표시" },
  { did: "기존 기능을 살핍니다", how: "기능을 추가하기 전에 같은 일을 하는 처리가 있는지 확인합니다.", to: "/work/diary/refresh", from: "영농일지 로그인" },
  { did: "빨라졌는지는 직접 재 봅니다", how: "같은 데이터로 고치기 전후를 쟀습니다. 측정할 때마다 생기는 차이보다 작으면 개선으로 적지 않았습니다.", to: "/work/dallimo/ranking", from: "달리모 순위" },
];

export default function Ai() {
  const [at, setAt] = useState(0);
  return (
    <main id="main" className="ai">
      <header>
        <Link className="more case-return" to="/work/farmtalk/toggle" viewTransition>← 팜톡톡 개발 사례</Link>
        <h1 tabIndex={-1}>AI에게 맡기고 <mark>결과는 직접 확인합니다</mark></h1>
        <p>팜톡톡 원격제어 화면의 상태 표시 문제를 Codex와 점검한 과정입니다.</p>
      </header>
      <section className="trace" aria-label="버그 하나를 고친 순서">
        <ol className="turns">
          {TURNS.map((t, i) => <li key={t.did}><button aria-expanded={at === i} onClick={() => setAt(i)}><small>{t.me ? "서동섭" : "Codex"}</small><b>{t.did}</b></button><p data-open={at === i}>{t.why}</p></li>)}
        </ol>
      </section>
      <section className="habits" aria-labelledby="habits">
        <h2 id="habits">맡길 때마다 지키는 세 가지</h2>
        <ul>{HABITS.map((h) => <li key={h.did}><h3>{h.did}</h3><p>{h.how}</p><Link className="more" to={h.to} viewTransition>{h.from} 보기</Link></li>)}</ul>
      </section>
    </main>
  );
}

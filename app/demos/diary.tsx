import { useDemos } from "./context";
import { pagesFor } from "./state";

const COUNTS = [50, 51, 251, 501];

export default function DiaryDemo() {
  const { state, send } = useDemos();
  const { count } = state.diary;
  const pages = pagesFor(count);

  return (
    <>
      <div className="side">
        <p className="label">한 달 동안 쓴 일지</p>
        <div className="segmented" role="group" aria-label="한 달 일지 개수">
          {COUNTS.map((n) => <button key={n} aria-pressed={n === count} onClick={() => send({ type: "count", count: n })}>{n}건</button>)}
        </div>
        <p className="answer" role="status">
          일지 {count}건을 50건씩 받으면 요청이 {pages}회 필요합니다.{" "}
          {pages === 1 ? "이때는 두 방식의 요청 수가 같습니다." : `날짜별 건수와 미리보기만 받으면 ${pages - 1}회 줄어듭니다.`}
        </p>
        <p className="fine">요청 수를 계산한 예시입니다. 실제로 잰 속도가 아닙니다.</p>
      </div>
      <div className="view requests">
        <section>
          <h3>일지 본문 조회</h3>
          <p className="big">{pages}<small>회</small></p>
          <ul className="reqs">
            {Array.from({ length: pages }, (_, i) => <li key={i}><span>{i + 1}페이지</span><b>{Math.min(50, count - i * 50)}건</b></li>)}
          </ul>
        </section>
        <section>
          <h3>월간 요약 조회</h3>
          <p className="big">1<small>회</small></p>
          <ul><li><span>날짜별 건수</span><b>한 달</b></li></ul>
        </section>
      </div>
    </>
  );
}

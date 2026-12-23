import { Phone } from "../components/phone";
import { useDemos } from "./context";
import { clock, myRank, standings } from "./state";

export default function DallimoDemo() {
  const { state, send } = useDemos();
  const { best, last, improved } = state.dallimo;
  const rows = standings(best);
  const rank = myRank(best);

  return (
    <>
      <div className="side">
        <div className="actions">
          <button className="primary" onClick={() => send({ type: "run", seconds: 548 })}>9분 08초 추가</button>
          <button onClick={() => send({ type: "run", seconds: 640 })}>10분 40초 추가</button>
        </div>
        <p className="answer" role="status">
          {last === null
            ? "지금 최고 기록은 10분 13초입니다. 더 빠른 기록과 느린 기록을 각각 넣어 보세요."
            : `${clock(last)} 완주. ${improved ? "최고 기록이 바뀌었습니다." : "최고 기록은 그대로입니다."} 현재 ${rank}위입니다.`}
        </p>
      </div>
      <div className="view">
        <Phone className="run">
          <div className="ranking">
            <small>코스 랭킹</small>
            <strong>가상 호수 코스 1.9km</strong>
            <div className="mine"><span>내 순위<b>{rank}<i>위</i></b></span><span>내 기록<b>{clock(best)}</b></span></div>
            {/* 줄이 미끄러지듯 바뀌도록 DOM 순서는 고정하고 위치만 옮긴다. 읽는 순서는 아래 목록이 맡는다. */}
            <div className="board" aria-hidden="true">
              {["러너 A", "러너 B", "나"].map((name) => {
                const i = rows.findIndex((r) => r.name === name);
                return <div key={name} data-me={name === "나"} style={{ transform: `translateY(${i * 100}%)` }}><span>{i + 1}</span>{name}<b>{clock(rows[i].seconds)}</b></div>;
              })}
            </div>
            <ol className="sr">{rows.map((r) => <li key={r.name}>{r.name} {clock(r.seconds)}</li>)}</ol>
          </div>
        </Phone>
      </div>
    </>
  );
}

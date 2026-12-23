import { Phone } from "../components/phone";
import { useDemos } from "./context";
import { DISHES } from "./state";

const NOTICES = [
  { title: "식사 안내", text: "오늘의 식단을 확인하세요." },
  { title: "리뷰 요청", text: "오후 9시 · 오늘 식사는 어땠나요?" },
];

export default function NutritionDemo() {
  const { state, send } = useDemos();
  const s = state.nutrition;
  const unread = s.read.filter((r) => !r).length;
  const path = s.from === "review" ? ["알림", "리뷰 작성"] : ["알림", "식단 목록", "리뷰 작성"];
  const step = s.screen === "none" ? 0 : s.screen === "menu" ? 1 : path.length - 1;

  return (
    <>
      <div className="side">
        <h3 className="label">받은 알림 <span className="badge" role="status" aria-label={`읽지 않은 알림 ${unread}개`}>{unread}</span></h3>
        <ul className="notices">
          {NOTICES.map((n, i) => (
            <li key={n.title}>
              <button data-read={s.read[i]} aria-pressed={s.from === (i ? "review" : "meal")} onClick={() => send({ type: "open", notice: i as 0 | 1 })}>
                <strong>{n.title}</strong>
                <span>{n.text}</span>
                <small>{s.read[i] ? "읽음" : "읽지 않음"}</small>
              </button>
            </li>
          ))}
        </ul>
        {s.from && (
          <ol className="path" aria-label="리뷰 작성까지 거치는 화면">
            {path.map((p, i) => <li key={p} aria-current={i === step ? "step" : undefined}>{p}</li>)}
          </ol>
        )}
      </div>
      <div className="view"><Phone><div className="screen" aria-live="polite">
        {s.screen === "none" && (
          <div className="empty">
            <p>알림을 열면 연결된 화면이 여기에 나옵니다.</p>
          </div>
        )}
        {s.screen === "menu" && (
          <>
            <h3>오늘의 식단 목록</h3>
            <p>리뷰를 쓰려면 먹은 식단을 찾아야 합니다.</p>
            <ul className="dishes">
              {DISHES.map((d) => (
                <li key={d}><button onClick={() => send({ type: "dish", dish: d })}>{d}</button></li>
              ))}
            </ul>
          </>
        )}
        {s.screen === "review" && (
          <form onSubmit={(e) => { e.preventDefault(); send({ type: "submit" }); }}>
            <h3>{s.dish} 리뷰 작성</h3>
            <fieldset>
              <legend>별점</legend>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} data-on={n <= s.rating}>
                  <input type="radio" name="rating" checked={s.rating === n} onChange={() => send({ type: "rate", rating: n })} aria-label={`${n}점`} />
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 7 7 .6-5.300 4.700 1.600 7.200L12 17.700 5.700 21.500l1.600-7.200L2 9.600 9 9Z" /></svg>
                </label>
              ))}
            </fieldset>
            <label htmlFor="review-text">한 줄 리뷰</label>
            <textarea id="review-text" rows={2} value={s.text} onChange={(e) => send({ type: "text", text: e.target.value })} />
            <button className="primary">작성해 보기</button>
            <p className="answer">{s.done ? "작성을 마쳤습니다. 예시라 저장하지 않습니다." : s.rating ? "작성 버튼을 눌러 보세요." : "별점을 먼저 골라 주세요."}</p>
          </form>
        )}
      </div></Phone></div>
    </>
  );
}

import { Phone } from "../components/phone";
import { useDemos } from "./context";
import type { Item } from "./state";

export default function ReloadDemo() {
  const { state, send } = useDemos();
  const { item, basket } = state.reload;
  const fixed = item === "유리";

  return (
    <>
      <div className="side">
        <p>유리병 사진을 플라스틱으로 잘못 제안한 상황입니다.</p>
        <label className="label" htmlFor="reload-item">신청 품목</label>
        <select id="reload-item" value={item} onChange={(e) => send({ type: "item", item: e.target.value as Item })}>
          <option>플라스틱</option>
          <option>유리</option>
        </select>
        <button className="primary" onClick={() => send({ type: "basket" })}>수거 목록에 담기</button>
        <p className="answer" role="status">
          {basket
            ? `${basket} 1개를 담았습니다. ${basket === "유리" ? "실제 품목과 맞습니다." : "품목을 유리로 바꿔 다시 담아 보세요."}`
            : "아직 담은 품목이 없습니다."}
        </p>
        <p className="fine">사진 분석이나 수거 접수는 하지 않습니다.</p>
      </div>
      <div className="view">
        <Phone>
          <div className="recog">
            <strong>인식된 폐기물</strong>
            <div className="line"><span>제안된 품목</span>{fixed ? <s>플라스틱</s> : <b>플라스틱</b>}</div>
            <div className="line"><span>신청할 품목</span><b data-fixed={fixed}>{item}</b></div>
            <div className="line"><span>수거 목록</span><b>{basket ? `${basket} 1개` : "비어 있음"}</b></div>
          </div>
        </Phone>
      </div>
    </>
  );
}

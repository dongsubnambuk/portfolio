import { Phone } from "../components/phone";
import { useDemos } from "./context";

const DEVICES = ["휴대폰", "태블릿"] as const;

export default function FarmtalkDemo() {
  const { state, send } = useDemos();
  const { mode, on } = state.farmtalk;
  const receiving = DEVICES.filter((_, i) => on[i]);

  return (
    <>
      <div className="side">
        <div className="segmented" role="group" aria-label="알림 설정을 저장하는 단위">
          <button aria-pressed={mode === "account"} onClick={() => send({ type: "mode", mode: "account" })}>계정별 설정</button>
          <button aria-pressed={mode === "device"} onClick={() => send({ type: "mode", mode: "device" })}>기기별 설정</button>
        </div>
        <p className="answer" role="status">
          {mode === "account" ? "설정이 하나라 두 기기가 함께 바뀝니다. " : "기기마다 따로 켜고 끌 수 있습니다. "}
          {receiving.length === 2 ? "두 기기 모두 경보를 받습니다." : receiving.length === 1 ? `${receiving[0]}만 경보를 받습니다.` : "경보를 받는 기기가 없습니다."}
        </p>
      </div>
      <div className="view devices">
        {DEVICES.map((name, i) => (
          <Phone key={name} className={i ? "tablet" : ""}>
            <div className="settings">
              <small>{name}</small>
              <strong>알림 설정</strong>
              <button role="switch" aria-checked={on[i]} aria-label={`${name} 장비 경보`} className="line" onClick={() => send({ type: "toggle", device: i as 0 | 1 })}>
                <span>장비 경보</span><i className="toggle" data-on={on[i]} />
              </button>
              <p data-on={on[i]}>{on[i] ? "이 기기에서 경보를 받습니다." : "이 기기에서는 경보를 받지 않습니다."}</p>
            </div>
          </Phone>
        ))}
      </div>
    </>
  );
}

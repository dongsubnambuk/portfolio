import { Phone } from "../components/phone";
import { useDemos } from "./context";

// 도형과 터치 영역은 하음 앱의 body-map.tsx, check.data.ts에서 가져왔다. (viewBox 290×448)
const FIGURE = [
  "M133 68v12q12 7 24 0V68",
  "M133 78c-13 4-25 12-29 22l-8 32c-3 16 4 36 8 54 4 24 4 46 6 66h70c2-20 2-42 6-66 4-18 11-38 8-54l-8-32c-4-10-16-18-29-22",
  "M104 100c-12 6-20 18-24 32l-18 76c-2 10 6 16 12 10l26-66",
  "M186 100c12 6 20 18 24 32l18 76c2 10-6 16-12 10l-26-66",
  "M110 254c-4 46-6 102-4 170h30c4-68 6-124 7-166",
  "M180 254c4 46 6 102 4 170h-30c-4-68-6-124-7-166",
];
const ZONES: [id: string, label: string, view: "front" | "back", x: number, y: number, w: number, h: number][] = [
  ["f-head", "머리 앞", "front", 117, 12, 54, 54],
  ["f-sl", "왼쪽 어깨 앞", "front", 62, 78, 60, 48],
  ["f-sr", "오른쪽 어깨 앞", "front", 168, 78, 60, 48],
  ["f-al", "왼쪽 팔 앞", "front", 44, 128, 56, 108],
  ["f-ar", "오른쪽 팔 앞", "front", 190, 128, 56, 108],
  ["f-chest", "가슴", "front", 105, 116, 80, 62],
  ["f-abdomen", "복부", "front", 108, 180, 74, 76],
  ["f-ll", "왼쪽 다리 앞", "front", 83, 258, 62, 174],
  ["f-lr", "오른쪽 다리 앞", "front", 146, 258, 62, 174],
  ["b-head", "머리 뒤", "back", 117, 10, 54, 52],
  ["b-neck", "목 뒤", "back", 119, 63, 52, 50],
  ["b-sl", "왼쪽 어깨 뒤", "back", 58, 80, 60, 50],
  ["b-sr", "오른쪽 어깨 뒤", "back", 172, 80, 60, 50],
  ["b-al", "왼쪽 팔 뒤", "back", 44, 132, 56, 108],
  ["b-ar", "오른쪽 팔 뒤", "back", 190, 132, 56, 108],
  ["b-upper", "등 위", "back", 105, 116, 80, 70],
  ["b-lower", "허리", "back", 108, 187, 74, 70],
  ["b-ll", "왼쪽 다리 뒤", "back", 83, 258, 62, 174],
  ["b-lr", "오른쪽 다리 뒤", "back", 146, 258, 62, 174],
];
const labelOf = (id: string) => ZONES.find((z) => z[0] === id)![1];

export default function HaeumDemo() {
  const { state, send } = useDemos();
  const { view, parts, last } = state.haeum;
  const ids = Object.keys(parts);

  return (
    <>
      <div className="side">
        <div className="segmented" role="group" aria-label="몸 그림 방향">
          <button aria-pressed={view === "front"} onClick={() => send({ type: "view", view: "front" })}>앞면</button>
          <button aria-pressed={view === "back"} onClick={() => send({ type: "view", view: "back" })}>뒷면</button>
        </div>
        {last && (
          <div>
            <p className="label">{labelOf(last)} 불편 강도</p>
            <div className="levels" role="group" aria-label={`${labelOf(last)} 불편 강도`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} aria-label={`${n}단계`} aria-pressed={parts[last] === n} onClick={() => send({ type: "level", level: n })}>{n}</button>
              ))}
            </div>
          </div>
        )}
        <p className="answer" role="status">
          {ids.length ? `오늘의 기록: ${ids.map((id) => `${labelOf(id)} ${parts[id]}단계`).join(", ")}` : "아직 고른 부위가 없습니다. 몸 그림을 눌러 보세요."}
        </p>
        <p className="fine">진단이나 치료를 안내하지 않습니다.</p>
      </div>
      <div className="view">
        <Phone className="wide">
          <div className="body">
            <strong>불편한 부위가 있나요?</strong>
            <div className="figure">
              <svg viewBox="0 0 290 448" aria-hidden="true">
                <g fill="#fff" stroke="#b9c0c6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                  <ellipse cx="145" cy="42" rx="25" ry="29" />
                  {FIGURE.map((d) => <path key={d} d={d} />)}
                </g>
              </svg>
              {ZONES.filter((z) => z[2] === view).map(([id, label, , x, y, w, h]) => (
                <button
                  key={id}
                  aria-label={label}
                  aria-pressed={id in parts}
                  data-level={parts[id]}
                  style={{ left: `${x / 2.9}%`, top: `${y / 4.48}%`, width: `${w / 2.9}%`, height: `${h / 4.48}%` }}
                  onClick={() => send({ type: "part", id })}
                />
              ))}
            </div>
          </div>
        </Phone>
      </div>
    </>
  );
}

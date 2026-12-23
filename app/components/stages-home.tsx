import { useState } from "react";
import { findProject } from "../data/site";
import { Device } from "./picture";
import { useDone, type StageProps } from "./scene";

export const shot = (file: string) => findProject(file.split("/")[0])!.images.find((i) => i.file.startsWith(`${file}.`))!;
const row = findProject("dallimo")!.benchmark!.rows.find((r) => r.label === "내 순위")!;

/** 실제로 잰 시간만큼 기다린 뒤에 순위가 뜬다. */
export function RankingStage({ mode, run }: StageProps) {
  const ms = mode ? row.after : row.before;
  const done = useDone(run, ms);
  return (
    <figure className="live wide" data-done={done}>
      <p className="huge">{mode ? "0.34초" : "4.18초"}<i key={run} style={{ animationDuration: run ? `${ms}ms` : "0s" }} aria-hidden="true" /></p>
      <Device shot={shot("dallimo/ranking")} width="400px" />
      <figcaption>테스트 서버에서 잰 시간(p95)만큼 기다립니다. 이름과 기록은 예시입니다.</figcaption>
    </figure>
  );
}

export function PhotoStage({ mode }: StageProps) {
  const right = mode ? 94 : 60;
  return (
    <figure className="live photo">
      <p className="huge">약 {right}%</p>
      <div className="dots" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => <i key={i} data-on={i < right} style={{ transitionDelay: `${(i % 40) * 12}ms` }} />)}</div>
      <Device shot={shot("reload/yolo")} width="320px" />
      <figcaption>내부 테스트 인식률을 사진 100장으로 바꿔 그렸습니다. 오른쪽은 실제 인식 결과 화면입니다.</figcaption>
    </figure>
  );
}

const PARTS = ["원격제어", "챗봇", "푸시 알림", "파일 저장"];
export function StoreStage({ mode }: StageProps) {
  return (
    <figure className="live store">
      <ul>{PARTS.map((p, i) => { const on = i < 2 || mode === 1; return <li key={p} data-on={on}>{p}<small>{on ? "됩니다" : "안 됩니다"}</small></li>; })}</ul>
      <Device shot={shot("farmtalk/home")} width="400px" />
      <figcaption>App Store에 공개된 팜톡톡 화면입니다.</figcaption>
    </figure>
  );
}

export function MotorStage({ mode, run }: StageProps) {
  const done = useDone(run, 1600);
  const state = !mode ? "1분 전에 받은 값" : done ? "방금 받은 센서값" : "새 센서값을 기다리는 중";
  return (
    <figure className="live motor" data-done={done}>
      <p className="now"><small>화면에 보이는 상태</small>{state}</p>
      <Device shot={shot("farmtalk/control")} width="560px" />
      <figcaption>App Store에 공개된 원격제어 화면입니다. 위쪽 상태 글은 흐름을 짧게 줄인 예시입니다.</figcaption>
    </figure>
  );
}

export function CalendarStage({ mode, run }: StageProps) {
  const [count, setCount] = useState(251);
  const calls = mode ? 1 : Math.max(1, Math.ceil(count / 50));
  return (
    <figure className="live calls">
      <p className="huge">요청 {calls}번</p>
      <ol key={run} aria-hidden="true">{Array.from({ length: calls }, (_, i) => <li key={i} style={{ animationDelay: `${i * 90}ms` }}>{mode ? "날짜별 개수와 미리보기" : `본문 ${Math.min(50, count - i * 50)}건`}</li>)}</ol>
      <label>한 달 일지 <b>{count}건</b><input type="range" min="1" max="500" value={count} onChange={(e) => setCount(+e.target.value)} /></label>
      <figcaption>일지 개수를 움직여 보세요. 50건씩 받을 때의 요청 횟수를 계산합니다.</figcaption>
    </figure>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { findProject } from "../data/site";
import { Device } from "./picture";

/** fixed는 고친 뒤인지, run은 전후가 바뀔 때마다 하나씩 는다. */
export type VisualProps = { fixed: boolean; run: number };

const shot = (file: string) => findProject(file.split("/")[0])!.images.find((i) => i.file.startsWith(`${file}.`))!;
const row = findProject("dallimo")!.benchmark!.rows.find((r) => r.label === "내 순위")!;

/** run이 바뀔 때마다 ms 뒤에 끝난다. 처음에는 끝난 상태다. */
function useDone(run: number, ms: number) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => setDone(run), ms);
    return () => clearTimeout(t);
  }, [run, ms]);
  return done === run;
}

/** 실제로 잰 시간만큼 기다린 뒤에 순위가 뜬다. */
function Ranking({ fixed, run }: VisualProps) {
  const ms = fixed ? row.after : row.before;
  const done = useDone(run, ms);
  return (
    <figure className="vis side-by" data-done={done}>
      <div>
        <p className="huge">{fixed ? "0.34초" : "4.18초"}</p>
        <i className="wait" key={run} style={{ animationDuration: run ? `${ms}ms` : "0s" }} aria-hidden="true" />
        <figcaption>테스트 서버에서 잰 시간(p95)만큼 기다립니다. 이름과 기록은 예시입니다.</figcaption>
      </div>
      <Device shot={shot("dallimo/ranking")} width="340px" eager />
    </figure>
  );
}

function Photo({ fixed }: VisualProps) {
  const right = fixed ? 94 : 60;
  return (
    <figure className="vis side-by photo">
      <div>
        <p className="huge">약 {right}%</p>
        <div className="dots" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => <i key={i} data-on={i < right} style={{ transitionDelay: `${(i % 40) * 12}ms` }} />)}</div>
        <figcaption>내부 테스트 인식률을 사진 100장으로 바꿔 그렸습니다. 옆은 실제 인식 화면입니다.</figcaption>
      </div>
      <Device shot={shot("reload/yolo")} width="340px" eager />
    </figure>
  );
}

const PARTS = ["원격제어", "챗봇", "푸시 알림", "파일 저장"];
function Store({ fixed }: VisualProps) {
  return (
    <figure className="vis side-by">
      <div>
        <ul className="parts">{PARTS.map((p, i) => { const on = i < 2 || fixed; return <li key={p} data-on={on}>{p}<small>{on ? "됩니다" : "웹만으로는 안 됩니다"}</small></li>; })}</ul>
        <figcaption>App Store에 공개된 팜톡톡 화면입니다.</figcaption>
      </div>
      <Device shot={shot("farmtalk/home")} width="340px" eager />
    </figure>
  );
}

function Motor({ fixed, run }: VisualProps) {
  const done = useDone(run, 1600);
  const state = !fixed ? "1분 전에 받은 값" : done ? "방금 받은 센서값" : "새 센서값을 기다리는 중";
  return (
    <figure className="vis side-by">
      <div>
        <p className="now" data-new={fixed && done}><small>화면에 보이는 상태</small>{state}</p>
        <figcaption>상태 글은 흐름을 짧게 줄인 예시입니다. 옆은 App Store에 공개된 원격제어 화면입니다.</figcaption>
      </div>
      <Device shot={shot("farmtalk/control")} width="340px" eager />
    </figure>
  );
}

type Rule = { what: string; unit?: string; slide: string; value: (n: number) => string; min: number; max: number; step?: number; start: number; calls: (n: number) => number; item: (i: number, n: number) => string; one: string; note: string };
/** 여러 번 하던 일을 한 번으로 줄인 문제. 양을 직접 바꿔 보며 차이를 센다. */
function count(r: Rule) {
  return function Count({ fixed, run }: VisualProps) {
    const [n, setN] = useState(r.start);
    const calls = fixed ? 1 : r.calls(n);
    return (
      <figure className="vis count">
        <p className="huge">{r.what} {calls}{r.unit ?? "번"}</p>
        <ol key={run} aria-hidden="true">{Array.from({ length: calls }, (_, i) => <li key={i} style={{ animationDelay: `${i * 70}ms` }}>{fixed ? r.one : r.item(i, n)}</li>)}</ol>
        <label>{r.slide} <b>{r.value(n)}</b><input type="range" min={r.min} max={r.max} step={r.step} value={n} onChange={(e) => setN(+e.target.value)} /></label>
        <figcaption>{r.note}</figcaption>
      </figure>
    );
  };
}

type Flow = { before: string[]; stop: string; after: string[]; note: string };
/** 어디에서 멈췄고 이제 어디까지 가는지 보여 준다. */
function flow(f: Flow) {
  return function Pipe({ fixed, run }: VisualProps) {
    const list = fixed ? f.after : f.before;
    return (
      <figure className="vis pipe">
        <ol key={`${run}${fixed}`}>
          {list.map((x, i) => { const bad = !fixed && i === list.length - 1; return <li key={x} data-bad={bad} style={{ animationDelay: `${i * 260}ms` }}>{x}{bad && <small>{f.stop}</small>}</li>; })}
        </ol>
        <figcaption>{f.note}</figcaption>
      </figure>
    );
  };
}
const DRAWN = "원리를 간단히 그렸습니다.";

/** 문제·원인·해결을 누르면 고치기 전과 고친 뒤로 바뀌는 화면 */
export const visuals: Record<string, (p: VisualProps) => ReactNode> = {
  ranking: Ranking, recognition: Photo, release: Store, motor: Motor,
  calendar: count({ what: "요청", slide: "한 달 일지", value: (n) => `${n}건`, min: 1, max: 500, start: 251, calls: (n) => Math.max(1, Math.ceil(n / 50)), item: (i, n) => `본문 ${Math.min(50, n - i * 50)}건`, one: "날짜별 개수와 미리보기", note: "일지 개수를 움직여 보세요. 50건씩 받을 때의 요청 횟수를 계산합니다." }),
  speech: count({ what: "음성 요청", slide: "챗봇 답변", value: (n) => `${n}자`, min: 70, max: 700, step: 10, start: 500, calls: (n) => Math.ceil(n / 70), item: (i, n) => `${Math.min(70, n - i * 70)}자`, one: "답변 전체", note: "답변 길이를 움직여 보세요. 70자씩 자를 때의 요청 횟수를 계산합니다." }),
  upload: count({ what: "다시 읽는 구간", unit: "개", slide: "달린 시간", value: (n) => `${n}분`, min: 10, max: 120, step: 10, start: 80, calls: (n) => n / 10, item: (i) => `${i * 10}~${i * 10 + 10}분`, one: "새로 온 구간만", note: `${DRAWN} 10분을 한 구간으로 잡았습니다.` }),
  session: count({ what: "토큰 갱신", slide: "동시에 실패한 API", value: (n) => `${n}개`, min: 2, max: 10, start: 5, calls: (n) => n, item: (i) => `API ${i + 1}이 갱신`, one: "한 번 갱신하고 결과를 함께 사용", note: `${DRAWN} 실패한 API 수를 움직여 보세요.` }),
  refresh: count({ what: "토큰 갱신", slide: "401을 받은 요청", value: (n) => `${n}개`, min: 2, max: 10, start: 4, calls: (n) => n, item: (i) => `요청 ${i + 1}이 갱신`, one: "팜톡톡이 한 번 갱신", note: `${DRAWN} 401을 받은 요청 수를 움직여 보세요.` }),
  health: count({ what: "건강 기록 읽기", slide: "겹쳐 온 알림", value: (n) => `${n}개`, min: 2, max: 10, start: 6, calls: (n) => n, item: (i) => `알림 ${i + 1}이 읽기`, one: "진행 중인 읽기를 함께 사용", note: `${DRAWN} 알림 수를 움직여 보세요.` }),
  watch: flow({ before: ["워치만 차고 달리기", "기록 보내기"], stop: "연결된 iPhone이 없습니다", after: ["워치만 차고 달리기", "워치에 파일로 저장", "iPhone과 다시 연결", "iPhone으로 보내기", "서버에 올리기"], note: "기록이 워치에서 서버까지 가는 순서입니다." }),
  delivery: flow({ before: ["코드 올리기", "package.json 찾기"], stop: "저장소 맨 위에는 파일이 없습니다", after: ["코드 올리기", "프로젝트 폴더에서 package.json 찾기", "웹 빌드", "S3에 올리기", "CodeDeploy로 EC2에 배포"], note: "GitHub Actions가 실행하는 순서입니다." }),
};

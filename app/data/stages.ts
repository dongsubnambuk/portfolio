import { findProject, type Shot } from "./site";

/** 화면에서 볼 곳. 캡처 크기에 대한 비율(%)로 왼쪽, 위, 너비, 높이 */
type Mark = [number, number, number, number];
export type Scene = { shot: Shot; caption: string; mark?: Mark };
/** 문제, 원인, 해결일 때 각각 앞에 올 화면 번호 */
export type Stage = { scenes: Scene[]; view: [number, number, number]; source: string };

const EXTRA: Shot[] = [
  { file: "farmtalk/tablet.png", alt: "태블릿에서 고온과 저온 기준을 정하고 경보알람을 켜는 팜톡톡 화면", caption: "태블릿 자동화 설정", frame: "tablet" },
  { file: "memme/inbox.png", alt: "맴매 앱 아래쪽에 새로 들어온 링크 목록이 열린 화면", caption: "공유한 링크가 모이는 인박스", frame: "plain" },
  { file: "eventory/tag0.png", alt: "해시태그를 입력하기 전 화면", caption: "해시태그 입력 단계", frame: "raw" },
  { file: "eventory/tag1.png", alt: "태그 두 개를 등록하고 축제를 입력하는 중인 화면", caption: "축제 입력 중", frame: "raw" },
];
const scene = (file: string, caption?: string, mark?: Mark): Scene => {
  const shot = [...EXTRA, ...findProject(file.split("/")[0])!.images].find((s) => s.file.startsWith(file + "."))!;
  return { shot, caption: caption ?? shot.caption, mark };
};
const one = (source: string, s: Scene): Stage => ({ scenes: [s], view: [0, 0, 0], source });

const STORE = "App Store에 공개된 화면입니다.";
const SAMPLE = "실제 앱 화면이고 이름과 기록은 예시 데이터입니다.";
const TEAM = "프로젝트에서 만든 실제 화면입니다.";

// 문제마다 실제 캡처를 연결한다. 공개된 캡처가 없는 문제는 글로만 보여 준다.
export const stages: Record<string, Stage> = {
  alerts: { scenes: [scene("farmtalk/alarm", "휴대폰의 자동화 설정"), scene("farmtalk/tablet", "태블릿의 자동화 설정")], view: [0, 0, 1], source: STORE },
  motor: one(STORE, scene("farmtalk/control", "측창 모터를 조작하는 원격제어 화면")),
  release: one(STORE, scene("farmtalk/home", "스토어에 낸 팜톡톡 앱의 홈 화면")),
  speech: one(STORE, scene("farmtalk/chat", "음성으로 답하는 챗봇 화면")),
  recognition: { scenes: [scene("reload/select", "사진을 찍어 폐기물을 고르는 화면", [2, 16, 96, 6.9]), scene("reload/yolo", "페트병 인식 결과입니다. 100%는 이 사진 한 장의 값입니다.")], view: [0, 0, 1], source: TEAM },
  pickup: one(TEAM, scene("reload/route", "가까운 수거지 다섯 곳을 이은 경로")),
  verify: { scenes: [scene("dallimo/ranking", "기록이 오르는 코스 순위"), scene("dallimo/run", "달리는 동안 코스 위에 있는지 확인", [3.5, 62, 93, 17]), scene("dallimo/result", "코스를 완주해 공식 기록으로 인증", [2.5, 68.3, 30, 3.4])], view: [0, 1, 2], source: SAMPLE },
  live: one(SAMPLE, scene("dallimo/live", "거리만 주고받아 순위를 보여주는 레이스")),
  share: one(STORE, scene("memme/inbox")),
  health: one(TEAM, scene("haeum/insights", "건강 앱의 수면 기록을 불러와 비교하는 화면")),
  hashtag: { scenes: [scene("eventory/tag0"), scene("eventory/tag1", "“축제”를 조합하는 중에 Enter를 눌러도 태그는 2개", [8, 26.6, 84, 13]), scene("eventory/tag2", "조합이 끝난 뒤 Enter를 누르면 3개", [8, 26.6, 84, 14])], view: [0, 1, 2], source: "공개된 코드를 실행해 캡처한 화면입니다." },
  review: one(TEAM, scene("nutrition/notice", "식사 안내와 리뷰 요청 알림")),
};

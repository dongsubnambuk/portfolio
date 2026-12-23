import { findProject, notesOf } from "./site";

/** 왼쪽 목록의 순서. did는 이름에 마우스를 올렸을 때 보이는 한 줄이다. */
export const MENU = [
  { slug: "farmtalk", where: "회사", did: "앱을 혼자 개발해 두 스토어에 냈습니다" },
  { slug: "diary", where: "회사", did: "화면 설계부터 프론트엔드 전부를 맡았습니다" },
  { slug: "dallimo", where: "개인", did: "기획부터 앱과 서버, 출시까지 혼자 했습니다" },
  { slug: "reload", where: "팀", did: "사진 인식을 제안하고 앱에 연결했습니다" },
  { slug: "memme", where: "팀", did: "로그인과 iOS 공유 기능을 만들었습니다" },
  { slug: "haeum", where: "팀", did: "앱 화면 전부를 혼자 만들었습니다" },
  { slug: "eventory", where: "팀", did: "PM과 프론트엔드를 함께 맡았습니다" },
  { slug: "nutrition", where: "팀", did: "실시간 알림과 식단 리뷰를 연결했습니다" },
].map((m) => ({ ...m, name: findProject(m.slug)!.name }));

/** 화면 아래에서 고르는 이름 */
export const SHORT: Record<string, string> = {
  ranking: "순위 조회 속도", verify: "완주 확인", live: "함께 달리기", upload: "기록 업로드", watch: "워치 기록",
  share: "링크 공유", session: "토큰 갱신", health: "건강 기록", alerts: "기기별 경보", motor: "모터 상태",
  toggle: "ON·OFF 버튼", release: "앱 출시", speech: "챗봇 음성", calendar: "달력 요청", refresh: "로그인 유지",
  recognition: "사진 인식", pickup: "수거 경로", delivery: "자동 배포", hashtag: "한글 해시태그", review: "리뷰 알림",
};
const FIRST = ["release", "motor", "toggle", "alerts", "speech"];
/** 문제와 이어지지 않는 예시만 따로 고르게 한다. */
const TRY: Record<string, string> = { dallimo: "내 순위 바꾸기", haeum: "몸 상태 기록", reload: "품목 고치기" };

export function viewsOf(slug: string) {
  const notes = notesOf(slug).map((n) => n.slug).sort((a, b) => FIRST.indexOf(a) - FIRST.indexOf(b));
  return [
    ...notes.map((id) => ({ id, name: SHORT[id] })),
    ...(TRY[slug] ? [{ id: "try", name: TRY[slug] }] : []),
    ...(findProject(slug)!.images.length ? [{ id: "screens", name: "앱 화면" }] : []),
  ];
}

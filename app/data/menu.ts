import { findNote, findProject, notesOf } from "./site";

/** 보여 주는 순서. lead는 첫 화면에 내세울 문제, did는 맡은 일, pics는 첫 화면에 쓸 실제 화면 */
export const MENU = [
  { slug: "farmtalk", where: "회사", lead: "release", did: "유비엔에서 Android와 iOS 앱을 혼자 개발했습니다. 웹 원격제어 화면과 경보 API도 맡았습니다.", pics: ["home", "control", "env"] },
  { slug: "dallimo", where: "개인", lead: "ranking", did: "기획부터 앱과 서버, App Store 출시까지 혼자 했습니다.", pics: ["ranking", "run", "result"] },
  { slug: "diary", where: "회사", lead: "calendar", did: "화면 설계부터 프론트엔드 전부를 혼자 만들었습니다.", pics: [] },
  { slug: "reload", where: "팀", lead: "recognition", did: "사진 인식 기능을 제안하고 학습부터 앱 연결까지 맡았습니다.", pics: ["select", "yolo"] },
  { slug: "memme", where: "팀, 프론트엔드 3명", lead: "share", did: "시작 화면과 로그인, iOS 공유 기능을 만들었습니다. 두 스토어에 출시한 앱입니다.", pics: ["timeline", "board"] },
  { slug: "haeum", where: "팀 5명", lead: "health", did: "앱 화면을 모두 혼자 설계하고 만들었습니다.", pics: ["home", "body"] },
  { slug: "eventory", where: "팀 6명", lead: "hashtag", did: "PM을 맡으면서 로그인과 행사 등록, QR 체크인 화면을 만들었습니다.", pics: ["tag2", "date"] },
  { slug: "nutrition", where: "팀 5명", lead: "review", did: "실시간 알림을 만들고 식단 리뷰 화면까지 이었습니다.", pics: ["menu", "notice"] },
].map((m) => ({ ...m, name: findProject(m.slug)!.name, shots: m.pics.map((f) => findProject(m.slug)!.images.find((i) => i.file.startsWith(`${m.slug}/${f}.`))!) }));

/** 문제와 별개로 직접 눌러 보는 예시 */
const TRY: Record<string, { title: string; text: string }> = {
  dallimo: { title: "기록을 넣고 순위를 바꿔 보세요", text: "순위는 가장 빠른 기록 하나로 매깁니다. 더 느린 기록을 넣으면 순위가 바뀌지 않습니다." },
  haeum: { title: "불편한 부위를 직접 눌러 보세요", text: "글로 적는 대신 몸 그림을 눌러 기록하게 했습니다. 부위마다 아픈 정도를 다섯 단계로 남깁니다." },
  reload: { title: "잘못 인식한 품목을 고쳐 보세요", text: "사진 인식은 틀릴 수 있습니다. 그래서 신청하기 전에 사용자가 품목을 확인하고 바꿀 수 있게 했습니다." },
};

/** 프로젝트 화면의 목록. 내세울 문제가 맨 앞에 온다. */
export function casesOf(slug: string) {
  const lead = MENU.find((m) => m.slug === slug)!.lead;
  const order = [lead, "toggle", "motor", "speech"];
  const at = (s: string) => (order.indexOf(s) + 9) % 9;
  const notes = notesOf(slug).map((n, i) => ({ id: n.slug, i })).sort((a, b) => at(a.id) - at(b.id) || a.i - b.i);
  const tryIt = TRY[slug];
  return [...notes.map(({ id }) => ({ id, title: findNote(id)!.title, text: "" })), ...(tryIt ? [{ id: "try", ...tryIt }] : [])];
}

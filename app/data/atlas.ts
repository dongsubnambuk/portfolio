import { MENU } from "./menu";

// "서 / 동 / 섭"의 자모 순서. 회사 프로젝트는 공개한 사례 요약 안에서만 쓴다.
const stories: Record<string, { note: string; question: string; decision: string; link: string }> = {
  farmtalk: {
    note: "motor",
    question: "버튼을 누른 순간, 장비는 벌써 켜졌을까?",
    decision: "사용자가 켜 달라고 요청한 시점과 장비가 실제로 켜진 시점은 다를 수 있습니다. 원격제어 화면에서 조작 요청과 장비의 현재 상태를 구분해 보여줬습니다.",
    link: "원격제어 화면을 고친 과정",
  },
  diary: {
    note: "calendar",
    question: "달력을 열 때 일지 내용까지 다 필요할까?",
    decision: "일지가 많은 달일수록 달력을 여는 데 오래 걸렸습니다. 날짜를 고르기 전에는 어느 날 기록을 썼는지만 알면 돼서, 달력에 표시할 정보에 맞춰 조회 방식을 바꿨습니다.",
    link: "달력 조회를 바꾼 과정",
  },
  dallimo: {
    note: "ranking",
    question: "내 순위 하나 보는 데 왜 4초나 걸릴까?",
    decision: "쿼리를 하나씩 실행해 보니 순위 화면을 열 때마다 기록 10만 건을 세 번씩 집계하고 있었습니다. 완주할 때 개인 최고 기록을 따로 저장하니 같은 테스트에서 응답 시간(p95)이 4.18초에서 0.34초로 줄었습니다.",
    link: "순위 조회 테스트 보기",
  },
  reload: {
    note: "recognition",
    question: "같은 유리병인데 왜 플라스틱으로 볼까?",
    decision: "틀린 사진을 모아 조명과 배경, 촬영 각도를 비교했습니다. 자주 틀린 조건의 사진을 더해 다시 학습시키니 내부 테스트에서 인식률이 약 60%에서 약 94%로 올랐습니다.",
    link: "틀린 사진을 비교한 과정",
  },
  memme: {
    note: "share",
    question: "앱이 꺼져 있으면 공유한 링크는 어디로 갈까?",
    decision: "Safari에서 공유를 누르면 맴매와 별개의 프로그램이 실행됩니다. 둘이 함께 쓸 수 있는 공간에 주소를 남기고, 맴매를 열 때 읽어 온 뒤 비우도록 했습니다.",
    link: "공유한 링크가 저장되는 과정",
  },
  haeum: {
    note: "health",
    question: "밤 11시부터 아침 7시까지 잤다면 어느 날의 잠일까?",
    decision: "자정을 기준으로 자르면 한 번 잔 잠이 이틀에 나뉩니다. 하음에서는 어제 낮 12시부터 오늘 낮 12시까지를 묶어, 밤새 잔 시간을 한 번에 볼 수 있게 했습니다.",
    link: "수면 기록을 묶은 기준",
  },
  eventory: {
    note: "hashtag",
    question: "‘축제’를 입력했는데 왜 ‘제’가 또 붙을까?",
    decision: "마지막 글자를 완성하는 Enter를 태그 등록으로도 처리하고 있었습니다. 한글을 조합하는 동안에는 등록을 미루고, 조합이 끝난 뒤 누른 Enter만 받도록 했습니다.",
    link: "한글 입력을 처리한 과정",
  },
  nutrition: {
    note: "review",
    question: "스무 명 중 다섯 명만 리뷰를 쓴 이유가 뭘까?",
    decision: "리뷰를 쓰려면 앱을 열고 오늘 먹은 메뉴부터 다시 찾아야 했습니다. 저녁 9시에 알림을 보내고, 누르면 그날 식단의 리뷰 작성 화면이 바로 열리게 했습니다.",
    link: "리뷰 알림을 설계한 과정",
  },
};

export const projects = MENU.map((project, i) => ({
  ...project, ...stories[project.slug], letter: "ㅅㅓㄷㅗㅇㅅㅓㅂ"[i],
}));
export const fromIndex = (n: number) => (n + projects.length) % projects.length;
export const projectUrl = (n: number) => n < 0 ? "/" : "/?project=" + projects[fromIndex(n)].slug;

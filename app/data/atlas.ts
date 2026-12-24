import { MENU } from "./menu";

// 회사 프로젝트는 공개한 사례 요약 안에서만 쓴다.
const stories: Record<string, { note: string; headline: string; decision: string; link: string }> = {
  farmtalk: {
    note: "motor",
    headline: "원격제어 요청과 실제 장비 상태를 구분해 표시하기",
    decision: "사용자가 켜 달라고 요청한 시점과 장비가 실제로 켜진 시점은 다를 수 있습니다. 원격제어 화면에서 조작 요청과 장비의 현재 상태를 구분해 보여줬습니다.",
    link: "원격제어 화면을 고친 과정",
  },
  diary: {
    note: "calendar",
    headline: "달력에서 날짜별 기록 여부만 먼저 조회하기",
    decision: "일지가 많은 달일수록 달력을 여는 데 오래 걸렸습니다. 날짜를 고르기 전에는 어느 날 기록을 썼는지만 알면 돼서, 달력에 표시할 정보에 맞춰 조회 방식을 바꿨습니다.",
    link: "달력 조회를 바꾼 과정",
  },
  dallimo: {
    note: "ranking",
    headline: "순위 집계를 조회 시점에서 완주 시점으로 옮기기",
    decision: "쿼리를 하나씩 실행해 보니 순위 화면을 열 때마다 기록 10만 건을 세 번씩 집계하고 있었습니다. 완주할 때 개인 최고 기록을 따로 저장하니 같은 테스트에서 응답 시간(p95)이 4.18초에서 0.34초로 줄었습니다.",
    link: "순위 조회 테스트 보기",
  },
  reload: {
    note: "recognition",
    headline: "오인식한 사진을 분류해 YOLOv8 재학습하기",
    decision: "틀린 사진을 모아 조명과 배경, 촬영 각도를 비교했습니다. 자주 틀린 조건의 사진을 더해 다시 학습시키니 내부 테스트에서 인식률이 약 60%에서 약 94%로 올랐습니다.",
    link: "틀린 사진을 비교한 과정",
  },
  memme: {
    note: "share",
    headline: "앱이 꺼져 있을 때 Safari에서 공유한 링크 저장하기",
    decision: "Safari에서 공유를 누르면 맴매와 별개의 프로그램이 실행됩니다. 둘이 함께 쓸 수 있는 공간에 주소를 남기고, 맴매를 열 때 읽어 온 뒤 비우도록 했습니다.",
    link: "공유한 링크가 저장되는 과정",
  },
  haeum: {
    note: "health",
    headline: "여러 알림이 겹칠 때 HealthKit 중복 조회 막기",
    decision: "걸음과 수면 데이터가 연달아 바뀌면 같은 날의 기록을 여러 번 읽게 됩니다. 이미 조회 중이라면 새 요청을 보내지 않고, 진행 중인 요청의 결과를 함께 쓰도록 했습니다.",
    link: "중복 조회를 막은 과정",
  },
  eventory: {
    note: "hashtag",
    headline: "한글 조합 중 Enter로 인한 태그 중복 등록 막기",
    decision: "마지막 글자를 완성하는 Enter를 태그 등록으로도 처리하고 있었습니다. 한글을 조합하는 동안에는 등록을 미루고, 조합이 끝난 뒤 누른 Enter만 받도록 했습니다.",
    link: "한글 입력을 처리한 과정",
  },
  nutrition: {
    note: "review",
    headline: "리뷰 알림에서 해당 날짜의 식단으로 연결하기",
    decision: "리뷰를 쓰려면 앱을 열고 오늘 먹은 메뉴부터 다시 찾아야 했습니다. 저녁 9시에 알림을 보내고, 누르면 그날 식단의 리뷰 작성 화면이 바로 열리게 했습니다.",
    link: "리뷰 알림을 설계한 과정",
  },
};

export const projects = MENU.map(project => ({
  ...project, ...stories[project.slug],
}));

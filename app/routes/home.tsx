import { Link } from "react-router";
import { Handoff } from "../components/handoff";
import { Scene, type Win } from "../components/scene";
import { CalendarStage, MotorStage, PhotoStage, RankingStage, StoreStage } from "../components/stages-home";
import { findProject, pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, "웹 개발부터 앱 출시까지 하는 개발자 서동섭입니다. 유비엔에서 팜톡톡 앱을 혼자 개발해 두 스토어에 냈습니다.");

const FARMTALK: Win[] = [
  {
    tab: "앱 출시", Stage: StoreStage, to: "/notes/release",
    title: <>쓰던 웹을 살려 <span className="nb"><mark>두 스토어</mark>에</span> <span className="nb">앱을 냈습니다</span></>,
    before: { label: "웹만 있을 때", text: "푸시 알림과 파일 저장 같은 휴대폰 기능을 쓸 수 없었습니다." },
    after: { label: "앱으로 낸 뒤", text: "웹은 그대로 연결하고 부족한 기능만 Kotlin과 Swift로 만들어 붙였습니다." },
  },
  {
    tab: "모터 상태", Stage: MotorStage, to: "/notes/motor",
    title: <>모터가 멈췄는지 <span className="nb"><mark>새 센서값으로</mark></span> <span className="nb">판단합니다</span></>,
    before: { label: "고치기 전", text: "상태가 약 1분마다 들어와 화면에는 지난 값이 보였습니다." },
    after: { label: "고친 뒤", text: "명령이 성공해도 멈췄다고 단정하지 않고 새 센서값이 오면 보여 줍니다." },
  },
];
const DIARY: Win[] = [{
  tab: "달력", Stage: CalendarStage, to: "/notes/calendar",
  title: <>한 달치 달력을 <span className="nb"><mark>요청 한 번</mark>으로</span> 불러옵니다</>,
  before: { label: "고치기 전", text: "날짜별 개수만 필요한데 한 달치 본문을 50건씩 끝까지 받았습니다." },
  after: { label: "고친 뒤", text: "날짜별 개수와 미리보기만 담은 응답을 새로 정했습니다." },
  note: "응답 형식은 서버 개발자와 협의했습니다.",
}];
const DALLIMO: Win[] = [{
  tab: "순위", Stage: RankingStage, to: "/notes/ranking", wait: 5200,
  title: <>4.2초 걸리던 순위를 <span className="nb"><mark>0.3초로</mark> 줄였습니다</span></>,
  before: { label: "고치기 전", text: "순위를 열 때마다 기록 10만 건을 세 번씩 다시 계산했습니다." },
  after: { label: "고친 뒤", text: "완주할 때 최고 기록만 따로 저장하고 순위는 그 표에서 읽습니다." },
}];
const RELOAD: Win[] = [{
  tab: "인식률", Stage: PhotoStage, to: "/notes/recognition",
  title: <>사진 인식률을 <span className="nb">약 60%에서</span> <span className="nb"><mark>약 94%로</mark> 올렸습니다</span></>,
  before: { label: "고치기 전", text: "유리병을 플라스틱으로 읽기도 했습니다. 조명과 배경, 각도가 학습 사진과 달랐습니다." },
  after: { label: "고친 뒤", text: "자주 틀리는 조건의 사진을 더해 YOLOv8을 다시 학습시켰습니다." },
  note: "품목이 100개가 넘어 사진 인식을 제안하고 앱에 연결했습니다.",
}];

const OTHERS = [
  { slug: "memme", team: "프론트엔드 3명, 두 스토어 출시", did: "로그인, iOS 공유 기능, 토큰 갱신, 소개 사이트" },
  { slug: "haeum", team: "5명 중 프론트엔드 1명", did: "앱 화면 전체, Apple 건강 연동, 푸시 알림" },
  { slug: "eventory", team: "6명 중 PM 겸 프론트엔드", did: "일정 관리, 로그인, 행사 등록과 검색" },
  { slug: "nutrition", team: "5명 중 프론트엔드 2명", did: "실시간 알림, 식단 리뷰 화면 연결" },
];
const SKILLS = [
  ["웹", "React, TypeScript, Next.js", "팜톡톡, AI 영농일지, 맴매 소개 사이트"],
  ["앱", "React Native, Expo, Swift, Kotlin", "팜톡톡, 달리모, 맴매, 하음"],
  ["서버", "Spring Boot, MySQL, Redis", "팜톡톡 API, 달리모 서버"],
  ["그 외", "YOLOv8, Flask, AWS, GitHub Actions", "새로고침 사진 인식과 배포"],
];

const LIST = [
  { slug: "farmtalk", where: "회사", did: "앱을 혼자 개발해 두 스토어에 출시" },
  { slug: "diary", where: "회사", did: "화면 설계와 프론트엔드 전체" },
  { slug: "dallimo", where: "개인", did: "기획, 앱, 서버, App Store 출시" },
  { slug: "reload", where: "팀", did: "사진 인식 제안과 재학습, 앱 연결" },
];

// 영역은 섞지 않는다. 한 줄 소개, AI에게 일을 맡기는 방식, 프로젝트, 기술과 이력 순서다.
export default function Home() {
  return (
    <main id="main" className="home">
      <header className="open">
        <p>유비엔 웹·앱 개발자 서동섭</p>
        <h1 tabIndex={-1}><span>웹부터 <mark>앱 출시까지</mark> 만듭니다</span> <span><b className="find">원인은 AI와 찾고</b> <b className="decide"><mark>결정은 제가</mark> 합니다</b></span></h1>
      </header>

      <Handoff />

      <span className="spot" id="projects" />
      <section className="list" aria-labelledby="list-title">
        <h2 id="list-title">프로젝트</h2>
        <ul>{LIST.map((x) => <li key={x.slug}><Link to={`#${x.slug}`}><b>{findProject(x.slug)!.name}</b><span>{x.did}</span><small>{x.where}</small></Link></li>)}</ul>
      </section>
      <Scene slug="farmtalk" dark from="회사 · 유비엔 AI솔루션개발팀" job="Android와 iOS 앱 단독 개발과 출시, 웹 원격제어 화면, 경보 발송 API" wins={FARMTALK} />
      <Scene slug="diary" from="회사 · 유비엔 AI솔루션개발팀" job="화면 설계와 프론트엔드 전체" wins={DIARY} />
      <Scene slug="dallimo" dark from="개인 · 혼자 개발" job="기획, iPhone과 Apple Watch 앱, 서버, App Store 출시" wins={DALLIMO} />
      <Scene slug="reload" from="팀 · 앱 3명, 웹 4명" job="사진 인식 제안과 재학습, 신청 앱과 기사용 앱, 웹 배포 자동화" wins={RELOAD} />

      <div className="rest">
        <section aria-labelledby="others-title">
          <h2 id="others-title">다른 팀 프로젝트</h2>
          <ul className="others">
            {OTHERS.map((o) => { const p = findProject(o.slug)!; return (
              <li key={o.slug}><Link to={`/work/${o.slug}`} viewTransition><b>{p.name}</b><span>{p.description}</span><span>{o.did}</span><small>{o.team}</small></Link></li>
            ); })}
          </ul>
        </section>
        <section aria-labelledby="skills-title">
          <h2 id="skills-title">기술과 쓴 곳</h2>
          <dl className="skills">{SKILLS.map(([k, v, w]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b><span>{w}</span></dd></div>)}</dl>
        </section>
        <section aria-labelledby="base-title">
          <h2 id="base-title">학력과 자격</h2>
          <ul className="base">
            <li><b>계명대학교 컴퓨터공학과</b><span>2020년 3월 입학, 2026년 2월 졸업</span></li>
            <li><b>정보처리기사, SQLD</b><span>컴퓨터활용능력 1급, 한국사능력검정시험 2급</span></li>
            <li><b>멋쟁이사자처럼 13기 부회장</b><span>동아리원 44명의 수업을 입문과 심화로 나눔</span></li>
            <li><b>수상 {site.awards.length}건, 논문 {site.papers.length}편</b><span>공모전과 한국정보기술학회</span></li>
          </ul>
          <p className="go"><Link className="button" to="/profile" viewTransition>이력 전체 보기</Link><Link className="more" to="/notes" viewTransition>푼 문제 {site.notes.length}개 모두 보기</Link></p>
        </section>
      </div>
    </main>
  );
}

import { Link } from "react-router";
import { Device } from "../components/picture";
import { Remote } from "../components/remote";
import { Words } from "../components/words";
import { MENU } from "../data/menu";
import { points } from "../data/points";
import { findNote, pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, "화면 개발부터 스토어 출시까지 혼자 해 본 개발자 서동섭입니다. 유비엔에서 팜톡톡 앱을 혼자 개발해 두 스토어에 출시했습니다.");

const FOOT: Record<string, string> = {
  dallimo: "테스트 서버에서 잰 시간입니다. 화면 속 이름과 기록은 예시입니다.",
  reload: "인식률은 내부 테스트 결과입니다.",
};

/** 화면이 없는 영농일지는 줄어든 요청을 그대로 그린다. */
const Calls = () => (
  <div className="calls-art" aria-hidden="true">
    <ol>{[50, 50, 50, 50, 50, 1].map((n, i) => <li key={i}>본문 {n}건</li>)}</ol>
    <p>날짜별 개수와 미리보기</p>
  </div>
);

function Tile({ slug }: { slug: string }) {
  const m = MENU.find((x) => x.slug === slug)!;
  const note = findNote(m.lead)!;
  return (
    <Link className="tile" data-p={slug} to={`/work/${slug}`} viewTransition>
      <div className="say">
        <p className="who"><b>{m.name}</b> {m.where}</p>
        <h3><Words text={note.title} point={points[m.lead].title} /></h3>
        <p>{m.did}</p>
        {FOOT[slug] && <small>{FOOT[slug]}</small>}
      </div>
      {m.shots.length ? <div className="pics" data-n={m.shots.length}>{m.shots.map((s) => <Device key={s.file} shot={s} width="340px" alt="" />)}</div> : <Calls />}
    </Link>
  );
}

export default function Home() {
  return (
    <main id="main" className="home">
      <section className="hero">
        <h1 tabIndex={-1}><span>화면부터 <mark>스토어 출시까지</mark></span> <span>혼자 해 본 개발자입니다</span></h1>
        <p>웹과 앱을 만듭니다. AI가 짠 코드는 원인과 결과를 직접 확인한 뒤에 씁니다.</p>
      </section>
      <section className="works" id="work" aria-labelledby="w1">
        <h2 id="w1">회사와 개인 작업</h2>
        <div className="tiles">{["farmtalk", "dallimo", "diary"].map((s) => <Tile key={s} slug={s} />)}</div>
      </section>
      <section className="ai-band" aria-labelledby="ai-title">
        <div>
          <h2 id="ai-title">AI가 고친 코드를 <mark>다시 고쳤습니다</mark></h2>
          <p>장비를 꺼도 버튼이 ON으로 돌아가는 버그였습니다. Codex가 고친 코드는 테스트를 통과했지만 버튼 순서만 보고 맞춘 것이었습니다.</p>
          <p>DB에서 장비 번호를 직접 조회했더니 네 장비가 모두 달랐습니다. 그 결과를 보여 주고 번호로 구분하게 다시 고쳤습니다.</p>
          <Link className="more" to="/ai" viewTransition>AI와 일하는 방식 보기</Link>
        </div>
        <Remote />
      </section>
      <section className="works" aria-labelledby="w2">
        <h2 id="w2">팀 프로젝트</h2>
        <div className="tiles pairs">{["reload", "memme", "haeum", "eventory", "nutrition"].map((s) => <Tile key={s} slug={s} />)}</div>
      </section>
    </main>
  );
}

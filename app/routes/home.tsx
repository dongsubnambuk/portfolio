import { Link, useOutletContext } from "react-router";
import { MENU } from "../data/menu";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, "웹 개발부터 앱 출시까지 하는 개발자 서동섭입니다. 유비엔에서 팜톡톡 앱을 혼자 개발해 두 스토어에 냈습니다.");

/** 첫 화면에는 한 줄 소개만 둔다. 왼쪽 이름에 올리면 그 프로젝트의 한 줄로 바뀐다. */
export default function Home() {
  const peek = MENU.find((m) => m.slug === useOutletContext<string>());
  return (
    <main id="main" className="pane intro">
      <h1 tabIndex={-1} data-away={!!peek}>
        <span>웹부터 <Link to="/work/farmtalk/release" viewTransition>앱 출시까지</Link> 만듭니다</span>
        <span>원인은 AI와 찾고</span>
        <span><Link to="/ai" viewTransition>결정은 제가</Link> 합니다</span>
      </h1>
      {peek && <p className="peek" key={peek.slug} aria-hidden="true"><small>{peek.name}</small>{peek.did}</p>}
    </main>
  );
}

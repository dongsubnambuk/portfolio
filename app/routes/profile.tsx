import { Link } from "react-router";
import { findProject, pageMeta, site } from "../data/site";

export const meta = () => pageMeta("이력", "유비엔 개발 업무와 개인 앱 출시, 수상과 논문, 활동과 자격을 정리했습니다.");

const related: Record<number, string[]> = { 0: ["farmtalk", "diary"], 1: ["dallimo"] };
// 채용하는 사람이 먼저 찾는 순서. 숫자는 site.profile의 위치다.
const AREAS = [
  { id: "work", title: "경력과 개인 개발", rows: [0, 1] },
  { id: "school", title: "학교와 활동", rows: [4, 3, 2] },
];

export default function Profile() {
  return (
    <main id="main" className="areas resume">
      <header className="open short">
        <p>웹·앱 개발자 서동섭</p>
        <h1 tabIndex={-1}><span>이력</span></h1>
        <p className="what">유비엔에서 스마트팜 웹과 앱, 서버를 만들고 있습니다.</p>
      </header>
      {AREAS.map((a) => (
        <section key={a.id} className="zone duty" aria-labelledby={a.id}>
          <h2 id={a.id}>{a.title}</h2>
          <div className="entries">
            {a.rows.map((i) => { const [title, body] = site.profile[i]; return (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
                {related[i] && <p className="links">{related[i].map((slug) => <Link key={slug} className="more" to={`/work/${slug}`} viewTransition>{findProject(slug)!.name} 보기</Link>)}</p>}
              </div>
            ); })}
          </div>
        </section>
      ))}
      <section className="zone duty" aria-labelledby="license">
        <h2 id="license">자격</h2>
        <ul className="license">{site.profile[5][1].split(" · ").map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="zone duty" aria-labelledby="awards">
        <h2 id="awards">수상</h2>
        <ul className="records">
          {site.awards.map(([year, name, prize]) => <li key={year + name}><span>{year}</span><p>{name}</p><strong>{prize}</strong></li>)}
        </ul>
      </section>
      <section className="zone duty" aria-labelledby="papers">
        <h2 id="papers">논문</h2>
        <ul className="records">
          {site.papers.map(([year, name, href]) => (
            <li key={href}><span>{year}</span><p>{name}</p><a className="more" href={href} target="_blank" rel="noreferrer">DBpia에서 보기<span className="sr"> 새 창</span></a></li>
          ))}
        </ul>
      </section>
    </main>
  );
}

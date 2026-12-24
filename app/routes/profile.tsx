import { letters, nameBox } from "../data/letters";
import { Link } from "react-router";
import { findProject, pageMeta, site } from "../data/site";

export const meta = () => pageMeta("이력", "유비엔 개발 업무와 개인 앱 출시, 기술, 수상과 논문, 활동과 자격을 정리했습니다.");

const related: Record<number, string[]> = { 0: ["farmtalk", "diary"], 1: ["dallimo"] };
const SKILLS = [
  ["웹", "React, TypeScript, Next.js", "이벤토리, 맴매 소개 사이트"],
  ["앱", "React Native, Expo, Swift, Kotlin", "달리모, 맴매, 하음"],
  ["서버", "Spring Boot, MySQL, Redis", "달리모 서버"],
  ["그 외", "YOLOv8, Flask, AWS, GitHub Actions", "새로고침 사진 인식과 배포"],
];

const Entry = ({ i }: { i: number }) => {
  const [title, body] = site.profile[i];
  return (
    <div className="entry">
      <h3>{title}</h3>
      <p>{body}</p>
      {related[i] && <p className="links">{related[i].map((s) => <Link key={s} className="more" to={`/work/${s}`} viewTransition>{findProject(s)!.name}</Link>)}</p>}
    </div>
  );
};

export default function Profile() {
  return (
    <main id="main" className="resume page-width">
      <header className="page-heading">
        <h1 tabIndex={-1}>이력</h1>
        <p>서동섭 · 웹·앱 개발자</p>
        <svg className="profile-cover" viewBox={nameBox} aria-hidden="true">
          {letters.map((d,i) => <path key={i} d={d} fillRule="evenodd" fill={i === 0 ? "var(--point)" : "currentColor"}/>)}
        </svg>
      </header>
      <div>
        <section><h2>경력과 개인 개발</h2><Entry i={0} /><Entry i={1} /></section>
        <section><h2>학교와 활동</h2><Entry i={4} /><Entry i={3} /><Entry i={2} /></section>
      </div>
      <div>
        <section><h2>기술과 쓴 곳</h2><dl className="skills">{SKILLS.map(([k, v, w]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b><span>{w}</span></dd></div>)}</dl></section>
        <section><h2>수상</h2><ul className="records">{site.awards.map(([year, name, prize]) => <li key={year + name}><span>{year}</span><p>{name}</p><b>{prize}</b></li>)}</ul></section>
        <section><h2>논문</h2><ul className="records">{site.papers.map(([year, name, href]) => <li key={href}><span>{year}</span><p>{name}</p><a className="more" href={href} target="_blank" rel="noreferrer">DBpia<span className="sr"> 새 창</span></a></li>)}</ul></section>
        <section><h2>자격</h2><p>{site.profile[5][1].split(" · ").join(", ")}</p></section>
      </div>
    </main>
  );
}

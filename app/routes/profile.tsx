import { Link } from "react-router";
import { BriefcaseBusiness, GraduationCap, Layers3, Trophy, BookOpenText, BadgeCheck } from "lucide-react";
import { findProject, pageMeta, site } from "../data/site";

export const meta = () => pageMeta("이력", "유비엔 개발 업무와 개인 앱 출시, 기술, 수상과 논문, 활동과 자격을 정리했습니다.");

const related: Record<number, string[]> = { 1: ["dallimo"] };
const SKILLS = [
  ["웹", "React, TypeScript, Next.js", "팜톡톡, AI 영농일지, 이벤토리, 맴매 소개 사이트"],
  ["앱", "React Native, Expo, Swift, Kotlin", "팜톡톡, 달리모, 맴매, 하음"],
  ["서버", "Spring Boot, MySQL, Redis", "팜톡톡 경보와 음성 전송, 달리모 서버"],
  ["그 외", "YOLOv8, Flask, AWS, GitHub Actions", "새로고침 사진 인식과 배포"],
];

const Entry = ({ i }: { i: number }) => {
  const [title, body] = site.profile[i];
  if (i === 0) return (
    <div className="entry career">
      <h3>{title}</h3>
      {["farmtalk", "diary"].map(slug => {
        const project = findProject(slug)!;
        return <div key={slug}>
          <Link className="more" to={"/work/" + slug} viewTransition>{project.name}</Link>
          <span>{project.role}</span>
          <p>{project.scope}</p>
          <small>프로젝트 기간 {project.period?.split(" · ").at(-1)}</small>
        </div>;
      })}
    </div>
  );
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
        <h1 tabIndex={-1}><span className="sr">이력 · </span>{site.name}</h1>
        <p>프론트엔드 개발자</p>
        <img className="profile-cover" src={import.meta.env.BASE_URL + "art/code-mark.webp"} alt="" width="320" height="320"/>
      </header>
      <div>
        <section><h2><BriefcaseBusiness aria-hidden/>경력과 개인 개발</h2><Entry i={0} /><Entry i={1} /></section>
        <section><h2><GraduationCap aria-hidden/>학력과 활동</h2><Entry i={4} /><Entry i={3} /><Entry i={2} /></section>
      </div>
      <div>
        <section><h2><Layers3 aria-hidden/>주요 기술과 적용 경험</h2><dl className="skills">{SKILLS.map(([k, v, w]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b><span>{w}</span></dd></div>)}</dl></section>
        <section><h2><Trophy aria-hidden/>수상</h2><ul className="records">{site.awards.map(([year, name, prize]) => <li key={year + name}><span>{year}</span><p>{name}</p><b>{prize}</b></li>)}</ul></section>
        <section><h2><BookOpenText aria-hidden/>논문</h2><ul className="records">{site.papers.map(([year, name, href]) => <li key={href}><span>{year}</span><p>{name}</p><a className="more" href={href} target="_blank" rel="noreferrer">DBpia<span className="sr"> 새 창</span></a></li>)}</ul></section>
        <section><h2><BadgeCheck aria-hidden/>자격증</h2><p>{site.profile[5][1].split(" · ").join(", ")}</p></section>
      </div>
    </main>
  );
}

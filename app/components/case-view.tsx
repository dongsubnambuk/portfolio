import { Link } from "react-router";
import { casesOf } from "../data/menu";
import type { Note, Project } from "../data/site";
import { Reading } from "./reading";
import { Words } from "./words";

export function CaseView({ project, note }: { project: Project; note: Note }) {
  const details = "summary" in note
    ? [["문제", note.summary.problem], ["담당", note.summary.work], ["결과", note.summary.result]]
    : [["문제", note.story[0]], ["원인", note.story[1]], ["해결", note.story[2]]];
  const others = casesOf(project.slug).filter((entry) => entry.slug !== note.slug);

  return (
    <main id="main" className="room case-page">
      <article>
        <header className="case-heading">
          <Link className="more work-back" to={`/work/${project.slug}#cases`} viewTransition>{project.name} 개발 사례</Link>
          <h1 tabIndex={-1}><Words text={note.title} /></h1>
          <dl className="why">
            {details.map(([label, text]) => <div key={label}><dt>{label}</dt><dd><Words text={text} /></dd></div>)}
          </dl>
        </header>
        {!("summary" in note) && <Reading note={note} project={project} />}
        {note.slug === "toggle" && <Link className="more case-related" to="/ai" viewTransition>AI와 함께 고친 과정 보기</Link>}
      </article>
      {others.length > 0 && (
        <nav className="other-cases" aria-labelledby="other-cases-title">
          <h2 id="other-cases-title">다른 개발 사례</h2>
          <ul className="cases">
            {others.map((entry) => (
              <li key={entry.slug}><Link className="case-link" to={`/work/${project.slug}/${entry.slug}`} viewTransition>{entry.title}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}

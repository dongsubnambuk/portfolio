import { Link } from "react-router";
import { Words } from "./case";
import { points } from "../data/points";
import { findProject, type Note } from "../data/site";

// 제목만 훑어도 결과가 보이고, 옆에서 문제와 해결을 이어 읽는다.
export function Problems({ notes, showProject }: { notes: Note[]; showProject?: boolean }) {
  return (
    <ul className="problems">
      {notes.map((n) => (
        <li key={n.slug}>
          <Link to={`/notes/${n.slug}`} viewTransition>
            <h3><Words text={n.title} point={points[n.slug].title} /></h3>
            {showProject && <small>{findProject(n.project)!.name}</small>}
            <p><b>문제</b>{n.story[0]}</p>
            <p className="fix"><b>해결</b>{n.story[2]}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

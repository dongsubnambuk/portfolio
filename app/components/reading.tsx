import type { DetailedNote, Project } from "../data/site";
import { Bars } from "./bars";
import { Proof, Setup } from "./ranking-proof";

export function Reading({ note, project }: { note: DetailedNote; project: Project }) {
  return (
    <div className="case-reading">
      {note.chapters.map(({ title, body }, index) => (
        <section key={title}>
          <h2>{title}</h2>
          {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {note.slug === "ranking" && index === 0 && <div className="proof"><Setup /></div>}
          {note.slug === "ranking" && index === 1 && <div className="proof"><Proof /></div>}
        </section>
      ))}
      {note.ways && (
        <section className="ways">
          <h2>비교한 방법</h2>
          <ul>
            {note.ways.map((way) => (
              <li key={way.name} data-pick={!!way.pick}>
                <h3>{way.name}</h3>
                {way.pick && <small>선택한 방법</small>}
                <p>{way.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {note.checked && <section className="checked"><h2>이렇게 확인했습니다</h2><ul>{note.checked.map((check) => <li key={check}>{check}</li>)}</ul></section>}
      {note.slug === "ranking" && project.benchmark && <Bars data={project.benchmark} />}
      {note.left && <section><h2>아직 남은 점</h2><p>{note.left}</p></section>}
      {note.code && <p><a className="more" href={note.code} target="_blank" rel="noreferrer">근거 코드 보기<span className="sr"> 새 창</span></a></p>}
    </div>
  );
}

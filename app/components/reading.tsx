import { useRef } from "react";
import { findProject, type Note } from "../data/site";
import { Bars } from "./bars";
import { Proof, Setup } from "./ranking-proof";

/** 긴 설명은 궁금한 사람만 열어 읽는다. */
export function Reading({ note }: { note: Note }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const project = findProject(note.project)!;
  return (
    <>
      <button className="button" onClick={() => dialog.current!.showModal()}>고친 과정 자세히</button>
      <dialog ref={dialog} className="sheet" aria-labelledby={`${note.slug}-read`} onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}>
        <div className="paper">
          <header>
            <h2 id={`${note.slug}-read`}>{note.title}</h2>
            <button onClick={() => dialog.current!.close()}>닫기</button>
          </header>
          {note.chapters.map((c, i) => (
            <section key={c.title}>
              <h3>{c.title}</h3>
              {c.body.map((b) => <p key={b}>{b}</p>)}
              {note.slug === "ranking" && <div className="proof">{i === 0 ? <Setup /> : <Proof />}</div>}
            </section>
          ))}
          {note.ways && (
            <section className="ways">
              <h3>{note.ways.length === 2 ? "두" : "세"} 가지 방법을 비교했습니다</h3>
              <ul>{note.ways.map((w) => <li key={w.name} data-pick={!!w.pick}><small>{w.pick ? "고른 방법" : "쓰지 않은 방법"}</small><h4>{w.name}</h4><p>{w.why}</p></li>)}</ul>
            </section>
          )}
          {note.checked && <section className="checked"><h3>이렇게 확인했습니다</h3><ul>{note.checked.map((x) => <li key={x}>{x}</li>)}</ul></section>}
          {note.slug === "ranking" && project.benchmark && <Bars data={project.benchmark} />}
          {note.left && <section><h3>아직 남은 점</h3><p>{note.left}</p></section>}
          {note.code && <p><a className="more" href={note.code} target="_blank" rel="noreferrer">근거 코드 보기<span className="sr"> 새 창</span></a></p>}
        </div>
      </dialog>
    </>
  );
}

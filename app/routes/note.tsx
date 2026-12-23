import { Link } from "react-router";
import type { Route } from "./+types/note";
import { Bars } from "../components/bars";
import { Case, Words } from "../components/case";
import { Remote } from "../components/handoff";
import { NotFound } from "../components/not-found";
import { Race } from "../components/race";
import { Proof, Setup } from "../components/ranking-proof";
import { points } from "../data/points";
import { stages } from "../data/stages";
import { findNote, findProject, pageMeta, site } from "../data/site";

export function meta({ params }: Route.MetaArgs) {
  const n = findNote(params.slug);
  return n ? pageMeta(n.title, n.story[0]) : pageMeta("없는 페이지", "주소를 다시 확인해 주세요.");
}

export default function NotePage({ params }: Route.ComponentProps) {
  const note = findNote(params.slug);
  const project = findProject(note?.project);
  if (!note || !project) return <NotFound />;
  const at = site.notes.indexOf(note);
  const next = site.notes[(at + 1) % site.notes.length];

  return (
    <main id="main" className="areas" data-p={project.slug}>
      <header className="open short title">
        <p>{project.name}에서 푼 문제</p>
        <h1 tabIndex={-1}><Words text={note.title} point={points[note.slug].title} /></h1>
      </header>
      {note.slug in stages ? <Case key={note.slug} note={note} layout="left" inProject bare /> : (
        <section className="zone told" aria-labelledby="told-title">
          <h2 className="sr" id="told-title">문제와 해결</h2>
          <ol>{["문제", "원인", "해결"].map((l, i) => <li key={l}><b>{l}</b><p><Words text={note.story[i]} point={i === 2 ? points[note.slug].fix : undefined} /></p></li>)}</ol>
        </section>
      )}
      {note.slug === "ranking" && <section className="zone speed" aria-label="고치기 전과 고친 뒤 비교"><Race key="race" /></section>}
      <div className="zone read">
        <article>
          {note.slug === "toggle" && <Remote />}
          {note.chapters.map((c, i) => (
            <section key={c.title}>
              <h2>{c.title}</h2>
              {c.body.map((b) => <p key={b}>{b}</p>)}
              {note.slug === "ranking" && <div className="proof">{i === 0 ? <Setup /> : <Proof />}</div>}
            </section>
          ))}
          {note.ways && (
            <section className="ways">
              <h2>{note.ways.length === 2 ? "두" : "세"} 가지 방법을 비교했습니다</h2>
              <ul>{note.ways.map((w) => <li key={w.name} data-pick={!!w.pick}><small>{w.pick ? "고른 방법" : "쓰지 않은 방법"}</small><h3>{w.name}</h3><p>{w.why}</p></li>)}</ul>
            </section>
          )}
          {note.checked && (
            <section className="checked">
              <h2>이렇게 확인했습니다</h2>
              <ul>{note.checked.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          )}
          {note.slug === "ranking" && project.benchmark && <Bars data={project.benchmark} />}
          {note.left && <section className="left"><h2>아직 남은 점</h2><p>{note.left}</p></section>}
        </article>
        <aside>
          {note.result && <p className="result"><b>결과</b>{note.result}</p>}
          <p className="context">{project.name}, {note.topic}</p>
          <Link className="button" to={`/work/${project.slug}`} viewTransition>{project.name} 직접 써 보기</Link>
          {(note.code ? [{ text: "근거 코드 보기", href: note.code }] : project.links).map((l) => (
            <a key={l.href} className="more" href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>
          ))}
        </aside>
      </div>
      <Link className="zone next" to={`/notes/${next.slug}`} viewTransition><span>다음 문제</span><strong>{next.title}</strong></Link>
    </main>
  );
}

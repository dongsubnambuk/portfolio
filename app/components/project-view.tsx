import { Link } from "react-router";
import { notesOf, sampleNotes, type Project } from "../data/site";
import { stages } from "../data/stages";
import { Demo } from "../demos";
import type { DemoSlug } from "../demos/state";
import { Case } from "./case";
import { Problems } from "./problems";
import { Race } from "./race";
import { Screens } from "./screens";
import { Services } from "./services";

// 소개 한 줄과 같은 말이면 서비스 설명을 다시 적지 않는다.
const SAME = ["farmtalk", "memme", "eventory", "nutrition"];

export function ProjectView({ project: p }: { project: Project }) {
  const notes = notesOf(p.slug);
  const main = notes.find((n) => n.slug in stages);
  const rest = notes.filter((n) => n !== main && !(p.benchmark && n.slug === "ranking"));
  return (
    <main id="main" className="areas" data-p={p.slug}>
      <header className="open short">
        <p>{p.context}</p>
        <h1 tabIndex={-1}><span>{p.name}</span></h1>
        <p className="what">{p.description}</p>
      </header>
      <section className="zone duty" aria-labelledby="duty-title">
        <h2 id="duty-title">맡은 일</h2>
        <div>
          <p className="role">{p.role}</p>
          <dl>
            {!SAME.includes(p.slug) && <div><dt>서비스</dt><dd>{p.service}</dd></div>}
            <div><dt>기술</dt><dd>{p.tools.join(", ")}</dd></div>
            {p.links.length > 0 && <div><dt>확인</dt><dd className="links">{p.links.map((l) => <a key={l.href} className="more" href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>)}</dd></div>}
          </dl>
        </div>
      </section>
      {p.benchmark && (
        <section className="zone speed" aria-labelledby="speed-title">
          <h2 id="speed-title">내 순위 조회를 4.2초에서 <span className="nb"><mark>0.3초</mark>로</span> 줄였습니다</h2>
          <Race />
          <p><Link className="button" to="/notes/ranking" viewTransition>해결 과정 보기</Link></p>
        </section>
      )}
      {main && <Case key={main.slug} note={main} layout={p.slug === "reload" ? "right" : "left"} inProject />}
      <Demo slug={p.slug as DemoSlug} question={p.demo} />
      {rest.length > 0 && (
        <section className="zone block" aria-labelledby="more-title">
          <h2 id="more-title">{p.name}에서 푼 {main ? "다른 문제" : "문제"}</h2>
          <Problems notes={rest} />
        </section>
      )}
      {p.images.length > 0 && <Screens key={p.slug} shots={p.images} note={sampleNotes[p.slug]} />}
      <Services current={p.slug} />
    </main>
  );
}

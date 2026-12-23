import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { casesOf, MENU } from "../data/menu";
import { points } from "../data/points";
import { findNote, findProject, sampleNotes, type Note } from "../data/site";
import { stages } from "../data/stages";
import { Demo } from "../demos";
import type { DemoSlug } from "../demos/state";
import { Reading } from "./reading";
import { Remote } from "./remote";
import { Screens } from "./screens";
import { Stage } from "./stage";
import { visuals } from "./visuals";
import { Words } from "./words";

const LABELS = ["문제", "원인", "해결"];
/** 안에 든 버튼을 직접 누르는 문제 */
const HANDS: Record<string, DemoSlug> = { alerts: "farmtalk", share: "memme", hashtag: "eventory", review: "nutrition" };
const SWITCH: Record<string, [string, string]> = { release: ["웹만 있을 때", "앱 출시 뒤"] };

/** 고치기 전과 고친 뒤를 바꿔 보는 화면. 들어오면 고치기 전부터 한 번 보여 준다. */
function Show({ note }: { note: Note }) {
  const Visual = visuals[note.slug];
  const stage = stages[note.slug];
  const hands = note.slug === "toggle" || note.slug in HANDS;
  const both = !hands && (!!Visual || stage.scenes.length > 1);
  const [fixed, setFixed] = useState(true);
  const [run, setRun] = useState(0);
  const timer = useRef(0);
  const go = (v: boolean) => { clearTimeout(timer.current); setFixed(v); setRun((r) => r + 1); };

  useEffect(() => {
    if (!both || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    go(false);
    timer.current = window.setTimeout(() => go(true), note.slug === "ranking" ? 4900 : 2400);
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <div className="show" data-fixed={fixed}>
      <div className="fit">
        {both && <div className="ver" role="group" aria-label="화면 바꾸기">{[false, true].map((v) => <button key={String(v)} aria-pressed={fixed === v} onClick={() => go(v)}>{(SWITCH[note.slug] ?? ["고치기 전", "고친 뒤"])[+v]}</button>)}</div>}
        {note.slug === "toggle" ? <Remote /> : hands ? <Demo slug={HANDS[note.slug]} question={findProject(note.project)!.demo} /> : Visual ? <Visual fixed={fixed} run={run} /> : <Stage stage={stage} step={fixed ? 2 : 0} />}
      </div>
    </div>
  );
}

export function WorkView({ slug, view }: { slug: string; view?: string }) {
  const p = findProject(slug)!;
  const cases = casesOf(slug);
  const at = view ?? cases[0].id;
  const i = MENU.findIndex((m) => m.slug === slug);
  const next = MENU[(i + 1) % MENU.length];
  const list = useRef<HTMLOListElement>(null);

  // 위에 펼쳐져 있던 글이 접히면 누른 제목이 화면 밖으로 밀릴 수 있다.
  useEffect(() => {
    const open = list.current!.querySelector<HTMLElement>("[data-open=true]")!;
    if (view && open.getBoundingClientRect().top < 60) open.scrollIntoView({ block: "start" });
  }, [view]);

  return (
    <main id="main" className="work" data-p={slug}>
      <div className="room">
        <header className="head">
          <h1 tabIndex={-1}>{p.name}</h1>
          <p>{p.description}</p>
        </header>
        <ol className="cases" ref={list}>
          {cases.map((c) => {
            const open = c.id === at;
            const note = findNote(c.id);
            return (
              <li key={c.id} data-open={open}>
                <h2><Link to={`/work/${slug}/${c.id}`} preventScrollReset aria-current={open ? "page" : undefined}>{note ? <Words text={c.title} point={open ? points[c.id].title : undefined} /> : c.title}</Link></h2>
                {open && (note ? (
                  <>
                    <dl className="why">{LABELS.map((label, k) => <div key={label}><dt>{label}</dt><dd><Words text={note.story[k]} point={k === 2 ? points[c.id].fix : undefined} /></dd></div>)}</dl>
                    <Reading note={note} />
                    <Show note={note} />
                  </>
                ) : (
                  <><p className="why">{c.text}</p><div className="show"><div className="fit"><Demo slug={slug as DemoSlug} question={p.demo} /></div></div></>
                ))}
              </li>
            );
          })}
        </ol>
      </div>
      <section className="about" aria-label={`${p.name} 소개`}>
        <h2>{MENU[i].did}</h2>
        <dl>
          <div><dt>맡은 일</dt><dd>{p.role}</dd></div>
          <div><dt>기술</dt><dd>{p.tools.join(", ")}</dd></div>
          <div><dt>구분</dt><dd>{p.context.split(" · ").join(", ")}</dd></div>
          {p.links.length > 0 && <div><dt>링크</dt><dd className="links">{p.links.map((l) => <a key={l.href} className="more" href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>)}</dd></div>}
        </dl>
      </section>
      {p.images.length > 0 && <Screens shots={p.images} note={sampleNotes[slug]} />}
      <Link className="next" to={`/work/${next.slug}`} viewTransition><span>다음 프로젝트</span><b>{next.name}</b><p>{findNote(next.lead)!.title}</p></Link>
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { MENU, viewsOf } from "../data/menu";
import { points } from "../data/points";
import { findNote, findProject, sampleNotes, type Note } from "../data/site";
import { stages } from "../data/stages";
import { Demo } from "../demos";
import type { DemoSlug } from "../demos/state";
import { Remote } from "./remote";
import { Reading } from "./reading";
import { Screens } from "./screens";
import { Stage } from "./stage";
import { visuals } from "./visuals";
import { Words } from "./words";

const LABELS = ["문제", "원인", "해결"];
/** 안에 든 버튼을 직접 누르는 문제. 글을 눌러도 화면이 바뀌지 않는다. */
const HANDS: Record<string, DemoSlug> = { alerts: "farmtalk", share: "memme", hashtag: "eventory", review: "nutrition" };

/** 문제 하나. 왼쪽 글을 누르면 오른쪽 화면이 그때의 상태로 바뀐다. */
function Problem({ note }: { note: Note }) {
  const Visual = visuals[note.slug];
  const stage = stages[note.slug];
  const hands = note.slug === "toggle" || note.slug in HANDS;
  const linked = !hands && (!!Visual || stage.scenes.length > 1);
  const [step, setStep] = useState(2);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const go = (next: number) => { setStep(next); setRun((r) => r + 1); };

  // 들어오면 문제부터 한 번 보여 주고 해결에서 멈춘다.
  useEffect(() => {
    if (!linked || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = note.slug === "ranking" ? 5000 : 3200;
    go(0);
    timers.current = [window.setTimeout(() => setStep(1), wait / 2), window.setTimeout(() => go(2), wait)];
    return stop;
  }, []);

  return (
    <div className="problem">
      <div className="tell">
        <h2><Words text={note.title} point={points[note.slug].title} /></h2>
        <ol className="steps">
          {LABELS.map((label, i) => {
            const text = <><b>{label}</b><span><Words text={note.story[i]} point={i === 2 ? points[note.slug].fix : undefined} /></span></>;
            return <li key={label}>{linked ? <button aria-pressed={step === i} onClick={() => { stop(); go(i); }}>{text}</button> : <p>{text}</p>}</li>;
          })}
        </ol>
        <Reading note={note} />
      </div>
      <div className="show" data-fixed={step === 2}>
        {note.slug === "toggle" ? <Remote /> : hands ? <Demo slug={HANDS[note.slug]} question={findProject(note.project)!.demo} /> : Visual ? <Visual fixed={step === 2} run={run} /> : <Stage stage={stage} step={step} />}
      </div>
    </div>
  );
}

export function WorkView({ slug, view }: { slug: string; view?: string }) {
  const p = findProject(slug)!;
  const views = viewsOf(slug);
  const at = view ?? views[0].id;
  const note = findNote(at);
  const menu = MENU.find((m) => m.slug === slug)!;
  return (
    <main id="main" className="pane work" data-p={slug}>
      <header className="head">
        <div><h1 tabIndex={-1}>{p.name}</h1><p>{p.description}</p></div>
        <dl>
          <div><dt>{menu.where}</dt><dd>{menu.did}</dd></div>
          <div><dt>기술</dt><dd>{p.tools.filter((x) => !/^(MediaRecorder|AbortController)$/.test(x)).join(", ")}</dd></div>
        </dl>
        {p.links.length > 0 && <p className="links">{p.links.map((l) => <a key={l.href} className="more" href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>)}</p>}
      </header>
      <div className="body-area" key={at}>
        {note ? <Problem note={note} /> : at === "try" ? <Demo slug={slug as DemoSlug} question={p.demo} titled /> : <Screens shots={p.images} note={sampleNotes[slug]} />}
      </div>
      <nav className="picker" aria-label={`${p.name}에서 볼 것`}>
        <span>푼 문제</span>
        {views.map((v) => <Link key={v.id} to={`/work/${slug}/${v.id}`} preventScrollReset aria-current={v.id === at ? "page" : undefined}>{v.name}</Link>)}
      </nav>
    </main>
  );
}

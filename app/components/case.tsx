import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { points } from "../data/points";
import { findProject, type Note } from "../data/site";
import { stages } from "../data/stages";
import { Stage } from "./stage";

// 강조할 구절에 포인트 색을 주고 "94%로"가 % 뒤에서 끊기지 않게 묶는다.
const NB = /((?:약 )?\S*%\S*|두 번)/;
const keep = (s: string) => s.split(NB).map((w, i) => (i % 2 ? <span key={i} className="nb">{w}</span> : w));
export function Words({ text, point }: { text: string; point?: string }) {
  const at = point ? text.indexOf(point) : -1;
  if (!point || at < 0) return <>{keep(text)}</>;
  const rest = text.slice(at + point.length);
  // 숫자 뒤 조사는 줄이 바뀌어도 숫자와 붙어 있어야 한다.
  const tail = /[\d%초번]$/.test(point) ? rest.match(/^[^\s]*/)![0] : "";
  return <>{keep(text.slice(0, at))}<span className={point.length < 7 ? "nb" : undefined}><mark>{point}</mark>{tail}</span>{keep(rest.slice(tail.length))}</>;
}

const LABELS = ["문제", "원인", "해결"];
const HOLD = [2600, 2600];

// 처음에는 해결된 상태로 그려 둔다. 화면이 여러 장이면 문제부터 한 번만 재생하고 해결에서 멈춘다.
export function Case({ note, layout, inProject, bare }: { note: Note; layout: "left" | "right"; inProject?: boolean; bare?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const [step, setStep] = useState(2);
  const [playing, setPlaying] = useState(false);
  const project = findProject(note.project)!;
  const stage = stages[note.slug];
  const many = stage.scenes.length > 1;

  const play = () => {
    clearTimeout(timer.current);
    setPlaying(true);
    setStep(0);
    timer.current = window.setTimeout(() => {
      setStep(1);
      timer.current = window.setTimeout(() => { setStep(2); setPlaying(false); }, HOLD[1]);
    }, HOLD[0]);
  };
  const line = (i: number) => <Words text={note.story[i]} point={i === 2 ? points[note.slug].fix : undefined} />;
  const pick = (i: number) => { clearTimeout(timer.current); setPlaying(false); setStep(i); };

  useEffect(() => {
    if (!many || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!;
    if (el.getBoundingClientRect().top > innerHeight * 0.6) setStep(0);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  return (
    <section ref={root} id={note.slug} className={`case zone${bare ? " bare" : ""}`} data-case={note.slug} data-layout={layout} data-step={step} data-playing={playing} data-many={many}>
      {bare ? <h2 className="sr">문제와 해결</h2> : (
        <div className="say">
          {!inProject && <p className="from">{project.name}<span>{project.label}</span></p>}
          <h2><Words text={note.title} point={points[note.slug].title} /></h2>
        </div>
      )}
      <ol className="steps">
        {LABELS.map((label, i) => (
          <li key={label}>
            {many ? <button aria-pressed={i === step} onClick={() => pick(i)}><b>{label}</b><span>{line(i)}</span></button> : <p><b>{label}</b><span>{line(i)}</span></p>}
          </li>
        ))}
      </ol>
      <div className="act"><Stage stage={stage} step={step} /></div>
      {!bare && <p className="go">
        <Link className="button" to={`/notes/${note.slug}`} viewTransition>해결 과정 보기</Link>
        {!inProject && <Link className="more" to={`/work/${project.slug}`} viewTransition>{project.name} 살펴보기</Link>}
      </p>}
    </section>
  );
}

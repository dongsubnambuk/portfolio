import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { findProject } from "../data/site";

/** 0은 고치기 전, 1은 고친 뒤 */
export type Mode = 0 | 1;
export type StageProps = { mode: Mode; run: number };
type Side = { label: string; text: string };

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 성과 하나. 전후 설명이 곧 버튼이고 옆 화면이 따라 바뀐다. */
export type Win = { tab: string; title: ReactNode; before: Side; after: Side; note?: string; to: string; wait?: number; Stage: (p: StageProps) => ReactNode };

/** 프로젝트 하나를 한 화면에 담는다. 위에는 소속과 맡은 일, 기술, 확인할 링크. 아래에는 성과. */
export function Scene({ slug, from, job, wins, dark }: { slug: string; from: string; job: string; wins: Win[]; dark?: boolean }) {
  const project = findProject(slug)!;
  const root = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const touched = useRef(false);
  const [at, setAt] = useState(0);
  const [{ mode, run }, set] = useState<StageProps>({ mode: 1, run: 0 });
  const show = (m: Mode) => set((s) => ({ mode: m, run: s.run + 1 }));
  // 고치기 전부터 한 번 보여 주고 고친 뒤에서 멈춘다.
  const play = (wait = 2600) => { clearTimeout(timer.current); if (still()) return; show(0); timer.current = window.setTimeout(() => show(1), wait); };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!touched.current) play(wins[0].wait);
    }, { threshold: 0.55 });
    io.observe(root.current!);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, [wins]);

  const pick = (m: Mode) => { touched.current = true; clearTimeout(timer.current); show(m); };
  const turn = (i: number) => { touched.current = true; setAt(i); play(wins[i].wait); };
  // 다음 장면에 덮인 상태에서 키보드로 들어오면 이 장면을 다시 꺼낸다.
  const uncover = (e: React.FocusEvent) => {
    if (!e.target.matches(":focus-visible")) return;
    const next = root.current!.nextElementSibling;
    if (next && next.getBoundingClientRect().top < innerHeight * 0.7) document.getElementById(slug)?.scrollIntoView();
  };
  const { title, before, after, note, to, Stage } = wins[at];

  return (
    <>
      <span className="spot" id={slug} />
      <section ref={root} className="scene" data-scene={slug} data-mode={mode} data-dark={dark || undefined} aria-labelledby={`${slug}-title`} onFocus={uncover}>
        <header className="head">
          <div>
            <p className="who">{from}</p>
            <h2 id={`${slug}-title`}>{project.name}</h2>
            <p>{project.description}</p>
          </div>
          <dl>
            <div><dt>맡은 일</dt><dd>{job}</dd></div>
            <div><dt>기술</dt><dd>{project.tools.filter((x) => !/^(MediaRecorder|AbortController)$/.test(x)).join(", ")}</dd></div>
            <div><dt>확인</dt><dd className="links">
              {project.links.slice(0, 2).map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.text}<span className="sr"> 새 창</span></a>)}
              <Link to={`/work/${slug}`} viewTransition>{project.name} 자세히</Link>
            </dd></div>
          </dl>
        </header>
        <div className="tell">
          {wins.length > 1 && <div className="tabs" role="group" aria-label={`${project.name}에서 한 일`}>{wins.map((w, i) => <button key={w.tab} aria-pressed={at === i} onClick={() => turn(i)}>{w.tab}</button>)}</div>}
          <h3>{title}</h3>
          <div className="sides">
            {[before, after].map((s, i) => (
              <button key={s.label} aria-pressed={mode === i} onClick={() => pick(i as Mode)}><b>{s.label}</b><span>{s.text}</span></button>
            ))}
          </div>
          {note && <p className="note">{note}</p>}
          <Link className="more" to={to} viewTransition>해결한 과정 보기</Link>
        </div>
        <Stage key={at} mode={mode} run={run} />
      </section>
    </>
  );
}

/** run이 바뀔 때마다 ms 뒤에 끝난다. 처음에는 끝난 상태다. */
export function useDone(run: number, ms: number) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => setDone(run), ms);
    return () => clearTimeout(t);
  }, [run, ms]);
  return done === run;
}

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Box, PenLine } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AtlasScroll } from "../components/atlas-scroll";
import { NameSculpture } from "../components/name-sculpture";
import { projectUrl, fromIndex, projects } from "../data/atlas";
import { pageMeta, site } from "../data/site";

export const meta = () => pageMeta(site.title, site.intro);
const subscribe = () => () => {};

export default function Home() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const reduced = useReducedMotion();
  const [preference, setPreference] = useState<boolean | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const fail = useCallback(() => setUnavailable(true), []);
  const enabled = mounted && !unavailable && (preference ?? !reduced);
  const selected = mounted ? projects.findIndex(p => p.slug === params.get("project")) : -1;
  const project = projects[selected];
  const dial = useRef<HTMLElement>(null);
  const touch = useRef<{x:number;y:number} | null>(null);

  useEffect(() => {
    try {
      const mode = localStorage.getItem("lettering");
      if (mode) setPreference(mode === "on");
    } catch { /* Storage is optional. */ }
  }, []);
  useEffect(() => {
    const nav = dial.current!;
    const target = nav.querySelector<HTMLElement>('[aria-current="true"]');
    const center = (animate: boolean) => {
      let left = 0;
      if (target) {
        // 두 칸만 보이는 화면에서는 팜톡톡과 영농일지를 같은 쪽에 둔다.
        left = target.offsetWidth * 2 >= nav.clientWidth - 1
          ? Math.floor(selected / 2) * nav.clientWidth
          : target.offsetLeft + (target.offsetWidth - nav.clientWidth) / 2;
      }
      nav.scrollTo({ left, behavior: animate && !reduced ? "smooth" : "instant" });
    };
    center(true);
    let width = nav.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === nav.clientWidth) return;
      width = nav.clientWidth;
      center(false);
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, [selected,reduced]);

  function step(by: number) {
    const next = selected < 0 ? (by > 0 ? 0 : projects.length - 1) : fromIndex(selected + by);
    navigate(projectUrl(next), {preventScrollReset:true,replace:selected >= 0});
  }
  function toggle() {
    setPreference(!enabled);
    try { localStorage.setItem("lettering", enabled ? "off" : "on"); } catch { /* private mode */ }
  }

  return (
    <AtlasScroll mounted={mounted} selected={selected}>
      <main id="main" className="home" data-selection={project?.slug ?? "home"}
        onKeyDown={e => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === "Escape" && project) navigate("/", {preventScrollReset:true});
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}>
        <div className="field"
          onTouchCancel={() => { touch.current = null; }}
          onTouchStart={e => {
            const p = e.touches[0];
            touch.current = e.touches.length === 1 ? {x:p.clientX,y:p.clientY} : null;
          }}
          onTouchEnd={e => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current.x;
            const dy = e.changedTouches[0].clientY - touch.current.y;
            if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) step(dx<0?1:-1);
            touch.current=null;
          }}>
          <NameSculpture selected={selected} enabled={enabled} onUnavailable={fail}/>
          <div className="identity page-width" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={project?.slug ?? "intro"} className={project ? "project-focus" : "intro"}
                initial={{ opacity:0, y:12 }} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}
                transition={{duration: reduced ? 0 : .24, ease:"easeOut"}}>
                {project ? <>
                  <Link to="/" className="return" preventScrollReset><ArrowLeft size={17}/> 소개로 돌아가기</Link>
                  <div className="byline"><h1 tabIndex={-1}>{project.name}</h1><p>{project.scope}</p></div>
                  <h2 className="question">{project.question}</h2>
                  <p className="decision">{project.decision}</p>
                  <div className="story-links">
                    <Link to={"/work/" + project.slug + "/" + project.note} className="explore" viewTransition>{project.link} <ArrowUpRight size={18}/></Link>
                    <Link to={"/work/" + project.slug} className="project-link" aria-label="프로젝트 자세히 보기" viewTransition>프로젝트 보기</Link>
                  </div>
                </> : <>
                  <h1 className="hero-copy" tabIndex={-1} aria-label={"웹·앱 개발자 서동섭입니다. " + site.intro}>{site.intro}</h1>
                  <div className="story-links">
                    <Link to={projectUrl(0)} className="explore" preventScrollReset>첫 사례 보기 <ArrowDown size={18}/></Link>
                    <Link to="/work" className="project-link" viewTransition>전체 프로젝트</Link>
                  </div>
                </>}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <section className="showcase page-width" aria-label="프로젝트 탐색">
          <div className="story-nav">
            <h2><PenLine size={18} aria-hidden/> {project?.groupTitle ?? "프로젝트"}</h2>
            {mounted && <span className="scroll-guide">
              {project ? <>{selected + 1} / {projects.length}</> : <><ArrowDown size={15} aria-hidden/>스크롤로 넘기기</>}
            </span>}
            <button type="button" className="mode" onClick={toggle} disabled={unavailable}
              aria-label={unavailable ? "3D를 지원하지 않아 기본 화면으로 표시 중" : enabled ? "3D 글자 끄기" : "3D 글자 켜기"} aria-pressed={enabled}>
              <Box size={16}/>{unavailable ? "기본 화면" : "3D 글자"}<i/>
            </button>
          </div>
          <div className="navigation">
            <button className="rotate" aria-label="이전 프로젝트" onClick={() => step(-1)}><ArrowLeft size={21}/></button>
            <nav className="dial" ref={dial} aria-label="이름으로 프로젝트 탐색">
              {projects.map((p,i) => <Link key={p.slug} to={projectUrl(i)} replace={!!project} preventScrollReset
                  data-group={p.groupId} aria-label={p.groupTitle + " " + p.name}
                  aria-current={i===selected ? "true" : undefined}>
                <span aria-hidden="true">{p.letter}</span>{p.name}
              </Link>)}
            </nav>
            <button className="rotate" aria-label="다음 프로젝트" onClick={() => step(1)}><ArrowRight size={21}/></button>
          </div>
        </section>
      </main>
    </AtlasScroll>
  );
}

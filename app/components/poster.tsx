import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { projects, projectUrl } from "../data/atlas";
import { site } from "../data/site";

// 확대 전 사진의 위치를 측정할 수 있도록 소개 문장은 배경 뒤에도 남겨 둔다.
export function Poster({ selected }: { selected: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLAnchorElement>(null);
  const previous = useRef(selected);
  const firstRender = useRef(true);
  const reduced = useReducedMotion();
  const project = projects[selected];
  const [start, problem, server, trace, end] = site.intro.split(/ (?=문제를 |서버까지 |따라가며 |원인을 )/);

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = selected;
    const opening = firstRender.current;
    firstRender.current = false;
    if (reduced || (!opening && old === selected)) return;
    const context = gsap.context(() => {
      if (opening) {
        if (!project) gsap.from(".type-row", { yPercent:102, stagger:.06, duration:.66, ease:"power4.out" });
        return;
      }
      const direction = selected > old ? 1 : -1;
      const timeline = gsap.timeline({ defaults: { ease:"power4.out" } });
      const r = portal.current!.getBoundingClientRect();
      const bounds = { left:r.left, top:r.top, width:r.width, height:r.height, borderRadius:r.height / 2 };
      if (!project) {
        timeline.set(".last-cover", { backgroundImage:"url(/art/" + projects[old].slug + ".webp)" })
          .to(".last-cover", { ...bounds, duration:.66, ease:"expo.inOut" })
          .to(".last-cover", { opacity:0, duration:.14 }, .54)
          .from(".type-row", { yPercent:-105, stagger:.045, duration:.55 }, .22);
        return;
      }
      if (old < 0) {
        timeline.set(".headline", { visibility:"visible" })
          .from(".photo", { ...bounds, duration:.68, ease:"expo.inOut", clearProps:"width,height,top,left,borderRadius" })
          .from(".photo-shade", { opacity:0, duration:.34 }, .24)
          .set(".headline", { visibility:"hidden" }, .62);
      } else {
        // 빠르게 넘겨도 직전 표지가 새 표지 뒤에 남는다.
        timeline.set(".last-cover", { backgroundImage:"url(/art/" + projects[old].slug + ".webp)" })
          .from(".photo", { yPercent:100 * direction, duration:.72, ease:"expo.inOut" })
          .from(".photo img", { yPercent:-60 * direction, scale:1.15, duration:.72, ease:"expo.inOut" }, 0);
      }
      timeline.from(".question-line", { yPercent:110 * direction, duration:.52, stagger:.065 }, .47)
        .from(".case-meta, .answer", { opacity:0, y:direction * 24, duration:.34 }, .53);
    }, stage);
    return () => context.revert();
  }, [selected, project, reduced]);

  return (
    <div ref={stage} className="poster-stage">
      <div className="headline" inert={!!project} aria-hidden={!!project}>
        <h1 className="hero-copy" tabIndex={-1} aria-label={"웹·앱 개발자 서동섭입니다. " + site.intro}>
          <span className="line"><span className="type-row">{start} <span>{problem}</span></span></span>{" "}
          <span className="line"><span className="type-row">{server} <svg className="trace" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden>
            <path fill="currentColor" d="M0 40H118L88 10H121L161 50 121 90H88L118 60H0Z"/>
          </svg>{trace}</span></span>{" "}
          <span className="line"><span className="type-row"><span className="aperture"/>{end}</span></span>
        </h1>
        <Link ref={portal} className="portal" to={projectUrl(0)} aria-label="첫 사례 보기" preventScrollReset>
          <img src="/art/farmtalk.webp" alt="" width="887" height="437" fetchPriority="high"/>
          <ArrowDown strokeWidth={2.6}/>
        </Link>
      </div>
      <div className="last-cover" aria-hidden/>
      {project && <>
        <div className="photo" key={project.slug + "-photo"} aria-hidden>
          <img style={{ viewTransitionName:"cover-" + project.slug }} src={"/art/" + project.slug + ".webp"} alt="" fetchPriority="high"/>
          <div className="photo-shade"/>
        </div>
        <article className="case-poster" key={project.slug} aria-live="polite">
          <header className="case-meta">
            <Link to="/" className="return" aria-label="소개로 돌아가기" preventScrollReset><ArrowLeft size={18}/>소개</Link>
            <h1 tabIndex={-1}>{project.name}</h1>
            <p>{project.scope}</p>
          </header>
          <h2 className="question">
            {project.lines.map((part,i) => <span className="line" key={part}>
              <span className="question-line">{i > 0 && " "}{part}</span>
            </span>)}
          </h2>
          <div className="answer">
            <p>{project.decision}</p>
            <div className="story-links">
              <Link to={"/work/" + project.slug + "/" + project.note} className="explore" viewTransition>{project.link}<ArrowUpRight size={20}/></Link>
              <Link to={"/work/" + project.slug} className="project-link" aria-label="프로젝트 자세히 보기" viewTransition>프로젝트 보기<ArrowUpRight size={18}/></Link>
            </div>
          </div>
        </article>
      </>}
    </div>
  );
}

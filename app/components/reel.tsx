import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// CSS의 .track 조건과 같아야 한다. 맞지 않으면 평범한 세로 스크롤로 남는다.
const SLIDE = "(min-width:1001px) and (min-height:740px) and (prefers-reduced-motion:no-preference) and (scripting:enabled)";
/** 한 장을 넘기는 데 필요한 세로 스크롤. 화면 높이의 배수다. CSS의 --step과 같다. */
const STEP = 1.1;
/** 한 장이 멈춰 있는 구간. 앞뒤로 이만큼은 움직이지 않는다. */
const HOLD = 0.22;

const ease = (x: number) => x * x * (3 - 2 * x);
const place = (t: number) => { const i = Math.floor(t); return i + ease(Math.min(1, Math.max(0, (t - i - HOLD) / (1 - HOLD * 2)))); };

/** 아래로 스크롤하면 프로젝트가 옆으로 한 장씩 넘어간다. */
export function Reel({ items, children }: { items: { slug: string; name: string }[]; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const now = useRef(0);
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  const last = Children.count(children) - 1;

  const go = useCallback((i: number, smooth = true) => {
    const el = track.current!;
    if (!matchMedia(SLIDE).matches) { document.getElementById(items[i].slug)?.scrollIntoView(); return; }
    const top = scrollY + el.getBoundingClientRect().top - 64 + i * STEP * innerHeight;
    scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
  }, [items]);

  useEffect(() => {
    const media = matchMedia(SLIDE);
    let frame = 0;
    const draw = () => {
      frame = 0;
      const box = track.current!.getBoundingClientRect();
      if (!media.matches) { reel.current!.style.transform = ""; setOn(false); return; }
      const t = Math.min(last, Math.max(0, (64 - box.top) / (STEP * innerHeight)));
      reel.current!.style.transform = `translate3d(${-place(t) * 100}%,0,0)`;
      now.current = Math.round(t);
      setAt(now.current);
      setOn(box.top < innerHeight * 0.4 && box.bottom > innerHeight * 0.6);
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    // 주소에 프로젝트 이름이 붙어 들어오면 그 장으로 간다.
    const hash = () => { const i = items.findIndex((x) => `#${x.slug}` === location.hash); if (i >= 0) requestAnimationFrame(() => go(i, false)); };
    draw();
    hash();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    addEventListener("hashchange", hash);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); removeEventListener("hashchange", hash); };
  }, [go, items, last]);

  // 키보드로 옆 장에 들어가면 그 장을 꺼내 온다.
  const reveal = (e: React.FocusEvent) => {
    const i = items.findIndex((x) => x.slug === e.target.closest(".scene")?.id);
    if (i >= 0 && i !== now.current && matchMedia(SLIDE).matches) go(i, false);
  };

  return (
    <div className="track" ref={track}>
      <nav className="rail" data-on={on} aria-label="프로젝트 넘기기">
        {items.map((x, i) => <a key={x.slug} href={`#${x.slug}`} aria-current={at === i ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(i); }}>{x.name}</a>)}
      </nav>
      <div className="pin"><div className="reel" ref={reel} onFocus={reveal}>{children}</div></div>
    </div>
  );
}

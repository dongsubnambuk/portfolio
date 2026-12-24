import { useEffect } from "react";
import { extent, glyphs, outline, plates } from "./code-shape";

const contours = glyphs.flatMap((points, glyph) =>
  plates.map(({z,depth,bevel}, layer) => ({
    path: outline(points,z+depth/2+bevel), glyph, layer,
  }))
);
const facePath = contours.filter(c => c.layer === 0).map(c => c.path).join(" ");

export function Arrival() {
  useEffect(() => {
    if (!document.documentElement.dataset.arrival) return;
    // ScrollRestoration may have restored a previous visit before hydration.
    window.scrollTo(0,0);
    const stage = document.querySelector<HTMLElement>(".arrival")!;
    const target = document.querySelector<HTMLElement>(".sculpture")!;
    const graphic = document.querySelector<HTMLElement>(".arrival-graphic")!;
    const travel = target.querySelector<HTMLElement>(".code-travel")!;
    const clock = stage.getAnimations().find(a => (a as CSSAnimation).animationName === "arrival-stage");
    if (!clock) return;
    // Use measured keyframes on the same document clock. Changing CSS variables
    // after first paint can leave a compositor animation on its initial values.
    const timing = {duration:Number(clock.effect!.getTiming().duration), fill:"both" as const};
    const wire = graphic.animate([],timing);
    const metal = travel.animate([],timing);
    const move = (animation: Animation, from: string, to: string) => {
      (animation.effect as KeyframeEffect).setKeyframes([
        {transform:from,offset:0},
        {transform:from,offset:.46,easing:"cubic-bezier(.44,0,.24,1)"},
        {transform:to,offset:1},
      ]);
      if (clock.startTime !== null) animation.startTime = clock.startTime;
      else animation.currentTime = clock.currentTime;
    };
    const align = () => {
      const rect = target.getBoundingClientRect();
      const viewport = stage.getBoundingClientRect();
      const dx = rect.left + rect.width/2 - (viewport.left + viewport.width/2);
      const dy = rect.top + window.scrollY + rect.height/2 - (viewport.top + viewport.height/2);
      const size = parseFloat(getComputedStyle(graphic).width);
      const identity = "translate3d(0px,0px,0) scale(1)";
      move(wire,identity,`translate3d(${dx}px,${dy}px,0) scale(${rect.width/size})`);
      move(metal,`translate3d(${-dx}px,${-dy}px,0) scale(${size/rect.width})`,identity);
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(target);
    observer.observe(document.querySelector(".intro")!);
    observer.observe(stage);
    const stop = () => {
      observer.disconnect();
      wire.cancel();
      metal.cancel();
    };
    document.addEventListener("arrival-end",stop,{once:true});
    return () => { stop(); document.removeEventListener("arrival-end",stop); };
  },[]);

  return <div className="arrival" aria-hidden="true">
    <div className="arrival-graphic">
      <svg viewBox={`0 0 ${extent*200} ${extent*200}`} strokeLinejoin="round" fill="none" strokeLinecap="round">
        <defs>
          <linearGradient id="alloy" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#324d6c"/><stop offset=".25" stopColor="#ccdfed"/>
            <stop offset=".48" stopColor="#47719f"/><stop offset=".74" stopColor="#e6f1fb"/>
            <stop offset="1" stopColor="#284b76"/>
          </linearGradient>
          <clipPath id="arrival-faces"><path d={facePath}/></clipPath>
          <linearGradient id="arrival-light">
            <stop stopColor="#b8d9ff" stopOpacity="0"/>
            <stop offset=".68" stopColor="#dbeeff" stopOpacity=".24"/>
            <stop offset=".94" stopColor="#fff9eb" stopOpacity=".82"/>
            <stop offset="1" stopColor="#fff" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* Keep the reveal and the outlines in the same SVG coordinate system
            until the live canvas takes over at the matching first pose. */}
        <image className="arrival-metal" href={import.meta.env.BASE_URL + "art/code-mark.webp"} width="100%" height="100%"/>
        <g className="arrival-wires">
          {contours.map(({path,glyph,layer},i) => <path key={i} d={path} pathLength="1"
            stroke={glyph === 1 ? "var(--signal)" : "url(#alloy)"}
            strokeWidth={layer === 0 ? 3.5 : 1.7} opacity={1 - layer*.13}
            style={{animationDelay:(layer*42+glyph*55)+"ms"}}/>)}
        </g>
        <g clipPath="url(#arrival-faces)">
          <g transform="matrix(1 0 -.36 1 0 0)">
            <rect className="arrival-glint" width="16%" height="100%" fill="url(#arrival-light)"/>
          </g>
        </g>
      </svg>
    </div>
    <div className="arrival-name" lang="en">
      <span>Dongseop</span> <span>Seo</span>
    </div>
  </div>;
}

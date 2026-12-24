import { useEffect } from "react";
import { extent, glyphs, outline, plates } from "./code-shape";

const contours = glyphs.flatMap((points, glyph) =>
  plates.map(({z,depth,bevel}, layer) => ({
    path: outline(points,z+depth/2+bevel), glyph, layer,
  }))
);

export function Arrival() {
  useEffect(() => {
    if (!document.documentElement.dataset.arrival) return;
    // ScrollRestoration may have restored a previous visit before hydration.
    window.scrollTo(0,0);
    const stage = document.querySelector<HTMLElement>(".arrival")!;
    const target = document.querySelector<HTMLElement>(".sculpture")!;
    const graphic = document.querySelector<HTMLElement>(".arrival-graphic")!;
    // The wire outline starts at the viewport centre. Move the actual hero
    // surface from there to its own layout box, ending at an identity transform.
    const align = () => {
      const rect = target.getBoundingClientRect();
      const viewport = stage.getBoundingClientRect();
      const dx = rect.left + rect.width/2 - (viewport.left + viewport.width/2);
      const dy = rect.top + window.scrollY + rect.height/2 - (viewport.top + viewport.height/2);
      const size = parseFloat(getComputedStyle(graphic).width);
      graphic.style.setProperty("--dx", dx+"px");
      graphic.style.setProperty("--dy", dy+"px");
      graphic.style.setProperty("--ratio", String(rect.width / size));
      target.style.setProperty("--dx", -dx+"px");
      target.style.setProperty("--dy", -dy+"px");
      target.style.setProperty("--ratio", String(size / rect.width));
    };
    const observer = new ResizeObserver(align);
    observer.observe(target);
    observer.observe(document.querySelector(".intro")!);
    observer.observe(stage);
    const stop = () => observer.disconnect();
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
        </defs>
        {contours.map(({path,glyph,layer},i) => <path key={i} d={path} pathLength="1"
          stroke={glyph === 1 ? "#ff925d" : "url(#alloy)"}
          strokeWidth={layer === 0 ? 3.5 : 1.7} opacity={1 - layer*.13}
          style={{animationDelay:(layer*42+glyph*55)+"ms"}}/>)}
      </svg>
    </div>
    <div className="arrival-name" lang="en">
      <span>Dongseop</span> <span>Seo</span>
    </div>
  </div>;
}

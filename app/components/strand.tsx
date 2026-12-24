import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import type { createFilament } from "./filament";

export function Strand(){
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createFilament>>();
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const target = canvas.current!;
    let disposed = false;
    let renderer: ReturnType<typeof createFilament>;
    const lost = () => { renderer?.dispose(); renderer = undefined; setScene(undefined); };
    target.addEventListener("webglcontextlost", lost);
    import("./filament").then(({createFilament}) => {
      if (disposed) return;
      renderer = createFilament(target);
      setScene(renderer);
    }).catch(lost);
    return () => { disposed = true; target.removeEventListener("webglcontextlost",lost); lost(); };
  },[reduced]);
  useEffect(() => { scene?.play(!paused); }, [scene,paused]);

  return <>
    <div className="sculpture" aria-hidden>
      <img src="/art/filament.webp" alt="" fetchPriority="high" hidden={!!scene}/>
      <canvas ref={canvas} style={{ visibility: scene ? "visible" : "hidden" }}/>
    </div>
    {scene && <button className="play-art" onClick={() => setPaused(p => !p)}
      aria-label={paused ? "모션 재생" : "모션 일시정지"}>
      {paused ? <Play size={17} fill="currentColor"/> : <Pause size={16} fill="currentColor"/>}
    </button>}
  </>;
}

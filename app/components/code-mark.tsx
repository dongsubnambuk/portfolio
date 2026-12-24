import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Box, Pause, Play } from "lucide-react";
import type { createCodeModel } from "./code-model";

export function CodeMark(){
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createCodeModel>>();
  const [paused, setPaused] = useState(false);
  const [grid, setGrid] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const target = canvas.current!;
    let disposed = false;
    let startTimer = 0;
    let create: typeof createCodeModel;
    let renderer: ReturnType<typeof createCodeModel>;
    const lost = () => { renderer?.dispose(); renderer = undefined; setScene(undefined); };
    target.addEventListener("webglcontextlost", lost);
    // Prepare the first frame behind the wire outline. Keep GPU setup out of scroll.
    const prepare = () => {
      clearTimeout(startTimer);
      startTimer = window.setTimeout(() => {
        window.removeEventListener("scroll",prepare);
        if (disposed) return;
        try {
          renderer = create(target);
          setScene(renderer);
        } catch { lost(); }
      }, 180);
    };
    import("./code-model").then(({createCodeModel}) => {
      if (disposed) return;
      create = createCodeModel;
      window.addEventListener("scroll",prepare,{passive:true});
      prepare();
    }).catch(lost);
    return () => {
      disposed = true;
      clearTimeout(startTimer);
      window.removeEventListener("scroll",prepare);
      target.removeEventListener("webglcontextlost",lost);
      lost();
    };
  },[reduced]);
  useEffect(() => {
    if (!scene) return;
    const play = () => scene.play(!paused);
    if (document.documentElement.dataset.arrival !== "active") return play();
    const land = () => { scene.land(); play(); };
    document.addEventListener("arrival-live",land,{once:true});
    document.addEventListener("arrival-end",play,{once:true});
    return () => {
      document.removeEventListener("arrival-live",land);
      document.removeEventListener("arrival-end",play);
    };
  },[scene,paused]);
  useEffect(() => { scene?.grid(grid); }, [scene,grid]);

  return <>
    <div className="sculpture" aria-hidden data-live={!!scene} data-paused={paused}>
      <div className="code-travel">
        <div className="code-turn">
          <img src={import.meta.env.BASE_URL + "art/code-mark.webp"} alt="" fetchPriority="high"/>
          <canvas ref={canvas} style={{ visibility: scene ? "visible" : "hidden" }}/>
        </div>
      </div>
    </div>
    <div className="art-tools" role="group" aria-label="3D 그래픽" aria-hidden={!scene}>
      {scene && <>
        <span lang="en">Three.js / GLSL</span>
        <button className="grid-art" aria-pressed={grid} onClick={() => setGrid(g => !g)}>
          <Box size={17} aria-hidden/>격자 보기
        </button>
        <button className="play-art" onClick={() => setPaused(p => !p)}
          aria-label={paused ? "모션 재생" : "모션 일시정지"}>
          {paused ? <Play size={15} fill="currentColor"/> : <Pause size={15} fill="currentColor"/>}
        </button>
      </>}
    </div>
  </>;
}

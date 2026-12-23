import { useRef, useState } from "react";
import type { Shot } from "../data/site";
import { Rail } from "./rail";
import { Device, Picture } from "./picture";

export function Screens({ shots, note }: { shots: Shot[]; note?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Shot | null>(null);
  const index = current ? shots.indexOf(current) : 0;
  const move = (d: number) => setCurrent(shots[(index + d + shots.length) % shots.length]);

  return (
    <section className="gallery" aria-labelledby="screens-title">
      <Rail label="앱 화면" title={<><h2 id="screens-title">실제 앱 화면</h2>{note && <p className="sample">{note}</p>}</>}>
        {shots.map((s) => (
          <li key={s.file}>
            <button onClick={() => { setCurrent(s); dialog.current?.showModal(); }} aria-label={`${s.caption} 크게 보기`}>
              <Device shot={s} width="(max-width:560px) 180px, 260px" />
            </button>
            <span>{s.caption}</span>
          </li>
        ))}
      </Rail>
      <dialog
        ref={dialog}
        aria-label="앱 화면 크게 보기"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
      >
        <div className="viewer">
          <div className="bar">
            {shots.length > 1 && <><button onClick={() => move(-1)}>이전</button><button onClick={() => move(1)}>다음</button></>}
            <button onClick={() => dialog.current?.close()}>닫기</button>
          </div>
          {current && <figure><Picture shot={current} width="600px" eager /><figcaption aria-live="polite">{current.caption}</figcaption>{note && <p className="sample">{note}</p>}</figure>}
        </div>
      </dialog>
    </section>
  );
}

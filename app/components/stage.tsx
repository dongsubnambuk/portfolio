import type { CSSProperties } from "react";
import type { Stage as Data } from "../data/stages";
import { Device } from "./picture";

// 실제 캡처를 겹쳐 두고 지금 읽는 단계의 화면을 앞으로 꺼낸다.
export function Stage({ stage, step }: { stage: Data; step: number }) {
  const at = stage.view[step];
  const n = stage.scenes.length;
  // 세 장이면 앞 화면의 왼쪽과 오른쪽에 한 장씩 둔다.
  const offset = (i: number) => (n === 3 ? ((i - at + n + 1) % n) - 1 : i - at);
  return (
    <figure className="stage" data-n={n}>
      <div className="shots">
        {stage.scenes.map(({ shot, mark }, i) => (
          <div key={shot.file} className="shot" data-front={i === at} data-frame={shot.frame} style={{ "--o": offset(i), zIndex: 9 - Math.abs(offset(i)) } as CSSProperties} aria-hidden={i !== at}>
            <Device shot={shot} width="420px">{mark && <i style={{ left: `${mark[0]}%`, top: `${mark[1]}%`, width: `${mark[2]}%`, height: `${mark[3]}%` }} />}</Device>
          </div>
        ))}
      </div>
      <figcaption><b>{stage.scenes[at].caption}</b><span>{stage.source}</span></figcaption>
    </figure>
  );
}

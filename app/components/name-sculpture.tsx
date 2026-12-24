import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { projects, projectUrl } from "../data/atlas";
import { letters, nameBox } from "../data/letters";
import type { mountLetters } from "./lettering";

export function NameSculpture({ selected, enabled, onUnavailable }: {
  selected: number; enabled: boolean; onUnavailable: () => void;
}) {
  const navigate = useNavigate();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<ReturnType<typeof mountLetters>>(undefined);
  const index = useRef(selected);
  const [active, setActive] = useState(false);
  const [hovered, hover] = useState(-1);

  useEffect(() => {
    index.current = selected;
    view.current?.select(selected);
  }, [selected]);
  useEffect(() => { view.current?.highlight(hovered); }, [hovered]);

  useEffect(() => {
    const root = host.current!;
    if (!enabled) return;
    let canceled = false;
    const paths = Array.from(root.querySelectorAll<SVGPathElement>(".type-link"));
    const lose = () => { if (!canceled) onUnavailable(); };
    import("./lettering").then(({mountLetters}) => {
      if (canceled) return;
      view.current = mountLetters(root, paths, index.current);
      if (!view.current) return lose();
      root.querySelector("canvas")?.addEventListener("webglcontextlost", lose, {once:true});
      setActive(true);
    }).catch(lose);
    return () => {
      canceled = true;
      view.current?.dispose();
      view.current = undefined;
      setActive(false);
      for (const path of paths) path.removeAttribute("transform");
    };
  }, [enabled, onUnavailable]);

  const destination = (i: number) => selected === i ? "/work/" + projects[i].slug : projectUrl(i);
  return <div className="letter-stage" ref={host} data-active={active}>
    <svg className="nameplate" viewBox={nameBox} aria-hidden="true">
      <defs>
        <linearGradient id="pearl" x2=".4" y2="1">
          <stop stopColor="#ffffff"/><stop offset=".6" stopColor="#a9c6ee"/><stop offset="1" stopColor="#7191be"/>
        </linearGradient>
      </defs>
      {projects.map((p,i) => (
        <path key={p.slug} className="type-link" data-complete={i < selected && i !== hovered} d={letters[i]} fillRule="evenodd"
          onClick={() => navigate(destination(i), {
            replace: selected >= 0 && selected !== i, preventScrollReset: selected !== i,
          })}
          onPointerEnter={e => { if (e.pointerType === "mouse") hover(i); }} onPointerLeave={() => hover(-1)}
          fill={selected === i || hovered === i ? "#ffad70" : "url(#pearl)"} />
      ))}
    </svg>
    {projects.map((p,i) => (
      <Link key={p.slug} className="pin" data-index={i} data-focused={selected === i}
        hidden={selected < 0 ? ![0,2,6].includes(i) : selected !== i}
        onMouseEnter={() => hover(i)} onMouseLeave={() => hover(-1)}
        onFocus={() => hover(i)} onBlur={() => hover(-1)}
        to={destination(i)} preventScrollReset={selected !== i}
        aria-label={p.name + (selected === i ? " 상세 보기" : " 선택")}>
        <span>{p.name}<ArrowUpRight size={15} /></span>
      </Link>
    ))}
  </div>;
}

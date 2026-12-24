import type { ReactNode } from "react";
import sizes from "../data/media.json";
import type { Shot } from "../data/site";
import { Phone } from "./phone";

const base = (file: string) => file.replace("/", "-").replace(/\.\w+$/, "");

export function Picture({ shot, width: shown, eager, priority, alt = shot.alt, className }: { shot: Shot; width: string; eager?: boolean; priority?: boolean; alt?: string; className?: string }) {
  const name = base(shot.file);
  const src = import.meta.env.BASE_URL + "media/" + name;
  const [width, height] = sizes[name as keyof typeof sizes];
  return (
    <img
      className={className}
      src={`${src}-960.webp`}
      srcSet={`${src}-480.webp 480w, ${src}-960.webp ${width}w`}
      sizes={shown}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

// 휴대폰 테두리가 없는 캡처에만 테두리를 두른다.
export function Device({ children, ...props }: Parameters<typeof Picture>[0] & { children?: ReactNode }) {
  const frame = props.shot.frame ?? "raw";
  if (frame === "raw") return <Phone><Picture {...props} />{children}</Phone>;
  if (frame === "tablet") return <Phone className="tablet"><Picture {...props} /></Phone>;
  return <Picture {...props} className={frame === "device" ? "device" : "plainshot"} />;
}

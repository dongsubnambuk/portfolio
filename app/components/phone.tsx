import type { ReactNode } from "react";

export function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`phone ${className}`}><div className="glass">{children}</div></div>;
}

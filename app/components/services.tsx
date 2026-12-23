import { Link } from "react-router";
import { site } from "../data/site";

const WHERE: Record<string, string> = { farmtalk: "회사", diary: "회사", dallimo: "개인" };
const ORDER = ["farmtalk", "diary", "dallimo", "reload", "memme", "haeum", "eventory", "nutrition"];

/** 메인의 프로젝트 목록과 같은 모양으로 다른 프로젝트를 잇는다. */
export function Services({ current }: { current: string }) {
  const others = ORDER.filter((s) => s !== current).map((s) => site.projects.find((p) => p.slug === s)!);
  return (
    <section className="zone list dark" aria-labelledby="services-title">
      <h2 id="services-title">다른 프로젝트</h2>
      <nav aria-label="프로젝트">
        <ul>{others.map((p) => <li key={p.slug}><Link to={`/work/${p.slug}`} viewTransition><b>{p.name}</b><span>{p.description}</span><small>{WHERE[p.slug] ?? "팀"}</small></Link></li>)}</ul>
      </nav>
    </section>
  );
}

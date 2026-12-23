import { Link } from "react-router";
import { site } from "../data/site";

const ORDER = ["farmtalk", "diary", "dallimo", "reload", "memme", "haeum", "eventory", "nutrition"];

/** 다 읽은 사람이 다른 프로젝트로 바로 건너가는 자리. 설명은 메인에 있으니 이름만 둔다. */
export function Services({ current }: { current: string }) {
  const others = ORDER.filter((s) => s !== current).map((s) => site.projects.find((p) => p.slug === s)!);
  return (
    <section className="zone jump" aria-labelledby="services-title">
      <h2 id="services-title">다른 프로젝트</h2>
      <nav aria-label="프로젝트">
        <ul>{others.map((p) => <li key={p.slug}><Link to={`/work/${p.slug}`} viewTransition>{p.name}</Link></li>)}</ul>
      </nav>
    </section>
  );
}

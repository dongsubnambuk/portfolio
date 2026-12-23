import type { Benchmark } from "../data/site";

export function Bars({ data }: { data: Benchmark }) {
  const max = Math.max(...data.rows.map((r) => r.before));
  return (
    <figure className="bars" data-reveal>
      <figcaption><strong>{data.caption}</strong>테스트 서버에서 실제로 잰 값입니다. 짧을수록 빠릅니다.</figcaption>
      <div className="rows">
        {data.rows.map((r) => (
          <dl key={r.label}>
            <dt>{r.label}</dt>
            {([["변경 전", r.before], ["변경 후", r.after]] as const).map(([when, v]) => (
              <dd key={when} data-after={when === "변경 후" || undefined}>
                <span>{when}</span>
                <div><i style={{ width: `${(v / max) * 100}%` }} aria-hidden="true" /><b>{v.toLocaleString("ko-KR")}{data.unit}</b></div>
              </dd>
            ))}
          </dl>
        ))}
      </div>
      <p>{data.method}</p>
    </figure>
  );
}

// 강조할 구절에 포인트 색을 주고 "94%로"가 % 뒤에서 끊기지 않게 묶는다.
const NB = /((?:약 )?\S*%\S*|두 번|두 스토어\S*)/;
const keep = (s: string) => s.split(NB).map((w, i) => (i % 2 ? <span key={i} className="nb">{w}</span> : w));

export function Words({ text, point }: { text: string; point?: string }) {
  const at = point ? text.indexOf(point) : -1;
  if (!point || at < 0) return <>{keep(text)}</>;
  const rest = text.slice(at + point.length);
  // 숫자 뒤 조사는 줄이 바뀌어도 숫자와 붙어 있어야 한다.
  const tail = /[\d%초번]$/.test(point) ? rest.match(/^[^\s]*/)![0] : "";
  return <>{keep(text.slice(0, at))}<span className={point.length < 7 ? "nb" : undefined}><mark>{point}</mark>{tail}</span>{keep(rest.slice(tail.length))}</>;
}

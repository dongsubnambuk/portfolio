// 숫자와 단위, 짧은 묶음이 줄바꿈으로 떨어지지 않게 한다.
const NB = /((?:약 )?\S*%\S*|두 번|두 스토어\S*)/;

export function Words({ text }: { text: string }) {
  return <>{text.split(NB).map((word, index) => (index % 2 ? <span key={index} className="nb">{word}</span> : word))}</>;
}

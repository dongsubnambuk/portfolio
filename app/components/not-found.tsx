import { Link } from "react-router";

export function NotFound() {
  return (
    <main id="main" className="pane plain">
      <h1 tabIndex={-1}>없는 페이지입니다.</h1>
      <p>주소가 바뀌었거나 잘못 입력됐습니다.</p>
      <p className="links"><Link className="more" to="/">첫 화면으로</Link></p>
    </main>
  );
}

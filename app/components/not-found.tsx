import { Link } from "react-router";

export function NotFound() {
  return (
    <main id="main" className="plain">
      <h1 tabIndex={-1}>없는 페이지입니다.</h1>
      <p>주소가 바뀌었거나 잘못 입력됐습니다.</p>
      <p className="links"><Link className="more" to="/">프로젝트 보기</Link><Link className="more" to="/notes">푼 문제 보기</Link></p>
    </main>
  );
}

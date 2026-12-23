// 순위 조회를 고친 근거. 메인에서는 요약만 보여 주고 자세한 내용은 여기에 둔다.
const COMMIT = "https://github.com/dongsubnambuk/dallimo/commit/4e5b53a8a9e7f925fd884b46e716d42f0d5aa163";

// 실제 커밋에서 바뀐 전체 인원 조회
const BEFORE = `SELECT COUNT(DISTINCT user_id)
FROM tbl_course_record
WHERE course_id = ?
  AND created_at >= ? AND created_at < ?`;
const AFTER = `SELECT COUNT(*)
FROM tbl_course_user_best
WHERE course_id = ?`;

export function Setup() {
  return <>
    <dl className="load">
            <div><dt>사용자</dt><dd>2만 명</dd></div>
            <div><dt>코스</dt><dd>1만 개</dd></div>
            <div><dt>한 코스에 쌓인 기록</dt><dd>10만 건</dd></div>
          </dl>
    <p className="fine">실제 이용자가 아니라 테스트용으로 만든 데이터입니다.</p>
  </>;
}

export function Proof() {
  return <>
    <div className="swap">
            <figure><figcaption>고치기 전에는 모든 기록에서 셌습니다</figcaption><pre><code>{BEFORE}</code></pre></figure>
            <figure><figcaption>고친 뒤에는 최고 기록 표에서 셉니다</figcaption><pre><code>{AFTER}</code></pre></figure>
          </div>
          <a className="more" href={COMMIT} target="_blank" rel="noreferrer">GitHub에서 바뀐 코드 보기<span className="sr"> 새 창</span></a>
    <table className="same">
            <caption>테스트에 넣은 기록과 두 방식의 결과</caption>
            <thead><tr><th scope="col">넣은 기록</th><th scope="col">원래 방식</th><th scope="col">새 표</th></tr></thead>
            <tbody>
              <tr><td>300초, 280초, 280초</td><td>280초</td><td>280초</td></tr>
              <tr><td>310초, 330초</td><td>310초</td><td>310초</td></tr>
            </tbody>
          </table>
  </>;
}

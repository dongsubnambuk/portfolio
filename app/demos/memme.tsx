import { Phone } from "../components/phone";
import { useDemos } from "./context";

export default function MemmeDemo() {
  const { state, send } = useDemos();
  const { kind, app, saved } = state.memme;
  const stored = kind === "url";

  return (
    <>
      <div className="side">
        <div className="actions">
          <button className="primary" onClick={() => send({ type: "share", kind: "url" })}>링크 공유</button>
          <button onClick={() => send({ type: "share", kind: "text" })}>일반 글자 공유</button>
        </div>
        <button onClick={() => send({ type: "launch" })} disabled={app === "on"}>맴매 열기</button>
        <p className="answer" role="status">
          {kind === null
            ? "맴매는 아직 꺼져 있습니다. 먼저 다른 앱에서 링크를 공유해 보세요."
            : kind === "text"
              ? "http로 시작하지 않는 글자는 링크로 저장하지 않습니다."
              : saved
                ? "링크를 새 보드에 저장했습니다."
                : app === "on"
                  ? "공유 저장 공간에서 링크를 읽었습니다. 보드에 저장해 보세요."
                  : "맴매가 꺼져 있어도 공유 저장 공간에 링크가 남습니다. 이제 맴매를 열어 보세요."}
        </p>
      </div>
      <div className="view">
        <Phone>
          {app === "off" ? (
            <div className="home-screen">
              <img src="/media/memme-character-480.webp" alt="" width="480" height="632" />
              <strong>맴매 꺼짐</strong>
              <p className="slot" data-full={stored}><span>공유 저장 공간</span><b>{stored ? "링크 1개" : "비어 있음"}</b></p>
            </div>
          ) : (
            <div className="chat">
              <strong>나와의 채팅</strong>
              <p className="bubble">주말에 읽을 글 모으기</p>
              {stored && !saved && (
                <div className="inbox">
                  <b>새로 들어온 링크</b>
                  <span>example.com/article</span>
                  <button className="primary" onClick={() => send({ type: "save" })}>보드에 저장</button>
                </div>
              )}
              {saved && <div className="boardcard"><b>읽을거리</b><span>example.com/article</span></div>}
              {!stored && <p className="fine">새로 들어온 링크가 없습니다.</p>}
            </div>
          )}
        </Phone>
      </div>
    </>
  );
}

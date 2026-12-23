import { useState, type KeyboardEvent } from "react";
import { Phone } from "../components/phone";
import { useDemos } from "./context";
import { MAX_TAGS } from "./state";

export default function EventoryDemo() {
  const { state, send } = useDemos();
  const { tags } = state.eventory;
  const [text, setText] = useState("");
  const [composing, setComposing] = useState(false);
  const [message, setMessage] = useState("");

  const add = () => {
    const tag = text.trim().replace(/^#/, "");
    if (!tag) return;
    setMessage(tags.includes(tag) ? `#${tag}은 이미 등록한 태그입니다.` : tags.length >= MAX_TAGS ? `태그는 ${MAX_TAGS}개까지 등록합니다.` : "");
    send({ type: "tag", tag });
    setText("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (composing || e.nativeEvent.isComposing) return;
    if (e.key === "Enter") { e.preventDefault(); add(); }
    else if (e.key === "Backspace" && !text && tags.length) send({ type: "untag", tag: tags.at(-1)! });
  };

  return (
    <>
      <div className="side">
        <ul className="rules">
          <li data-on={composing}>한글 조합 중에 누른 Enter는 무시합니다.</li>
          <li>같은 태그는 한 번만 등록합니다.</li>
          <li>빈 칸에서 Backspace를 누르면 마지막 태그를 지웁니다.</li>
        </ul>
        <p className="answer" role="status">
          {message || (composing ? "지금 한글을 조합하고 있습니다." : `태그 ${tags.length}개를 등록했습니다. 최대 ${MAX_TAGS}개까지 받습니다.`)}
        </p>
      </div>
      <div className="view">
        <Phone>
          <div className="tagform">
            <i className="progress" />
            <label htmlFor="tag-input">행사를 표현하는 해시태그를 추가해주세요</label>
            <div className="tags">
              {tags.map((t) => <button key={t} aria-label={`${t} 지우기`} onClick={() => send({ type: "untag", tag: t })}>#{t}<span aria-hidden="true">×</span></button>)}
            </div>
            <input
              id="tag-input" value={text} placeholder="예: 음악, 축제, 무료" enterKeyHint="done" autoComplete="off" maxLength={20}
              onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown}
              onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
            />
            <button className="primary" onClick={add}>태그 추가</button>
          </div>
        </Phone>
      </div>
    </>
  );
}

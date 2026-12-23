import { useState } from "react";
import { useOutletContext } from "react-router";
import { motion, useReducedMotion } from "motion/react";

export type DeskActions = { search: () => void; toggleTheme: () => void; dark: boolean };

export function Desk() {
  const { search, toggleTheme, dark } = useOutletContext<DeskActions>();
  const [pats, setPats] = useState(0);
  const reduce = useReducedMotion();
  return (
    <div className="desk">
      <img src="/art/desk.webp" width="1536" height="1024" alt="모니터와 스탠드, 잠든 고양이가 있는 책상" fetchPriority="high" />
      <button className="spot lamp" aria-label={dark ? "스탠드 켜기" : "스탠드 끄기"} onClick={toggleTheme}><span>{dark ? "불 켜기" : "불 끄기"}</span></button>
      <button className="spot monitor" aria-label="모니터에서 검색 열기" onClick={search}><span>프로젝트 검색</span></button>
      <button className="spot cat" aria-label="고양이 쓰다듬기" onClick={() => setPats(p => p + 1)}>
        <span>쓰다듬기</span>
        {pats > 0 && <motion.svg aria-hidden key={pats} viewBox="0 0 11 10"
          initial={{ opacity: 1, y: 0 }} animate={{ opacity: [1, 1, 0], y: reduce ? 0 : -44 }} transition={{ duration: 1.1 }}>
          <path fill="#ff5175" stroke="#641632" strokeWidth=".6" d="M1 2h1V1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1z"/>
        </motion.svg>}
      </button>
      <i className="spark s1" /><i className="spark s2" /><i className="spark s3" />
    </div>
  );
}

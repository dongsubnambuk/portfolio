import { useState, useRef } from "react";
import { motion } from "motion/react";
import { Check, Play, RotateCcw, Share2, X } from "lucide-react";
import { Picture } from "./picture";
import type { Project } from "../data/site";

const examples = {
  dallimo: { title: "코스 인증", Demo: Course },
  memme: { title: "링크 공유", Demo: Share },
  eventory: { title: "한글 태그 입력", Demo: Hashtags },
};

export function ProjectPreview({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const example = examples[project.slug as keyof typeof examples];
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="work-preview" onKeyDown={e => {
      if (open && e.key === "Escape") { setOpen(false); button.current?.focus(); }
    }}>
      <div hidden={open} className="preview-art" style={{ viewTransitionName:"cover-" + project.slug }}>
        <img className="work-cover" src={import.meta.env.BASE_URL + "art/" + project.slug + ".webp"} alt="" width="887" height="437" fetchPriority="high" />
        {project.images.length > 0 && <div className="preview-shots" aria-hidden>
          {project.images.slice(0, 2).map(shot => <Picture key={shot.file} shot={shot} width="160px" eager alt="" />)}
        </div>}
      </div>
      {example && <>
        <button ref={button} className="try-button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <><X size={18}/>닫기</> : <><Play size={16} fill="currentColor" />{example.title} 해보기</>}
        </button>
        {open && <motion.section className="example" aria-label={example.title + " 예시"} initial={{opacity:0}} animate={{opacity:1}}>
          <h2>{example.title} 예시</h2>
          <example.Demo />
        </motion.section>}
      </>}
    </div>
  );
}

// 같은 간격의 20개 구간을 따라간 비율만 비교한다. 나머지 인증 조건은 충족했다고 가정한다.
function Course() {
  const [count, setCount] = useState(17);
  const passes = count >= 17;
  const route = "M19 87 L58 87 Q70 87 77 76 L103 32 Q109 22 122 22 H201 Q214 22 221 34 L242 70 Q249 82 262 82 H325";
  return <>
    <p>출발점, 도착점, 거리와 속도 조건을 통과한 기록입니다. 코스와 겹치는 구간을 바꿔 보세요.</p>
    <svg className="course" viewBox="0 0 344 110" aria-hidden="true">
      <path d="M0 22 H42L131 110M7 110L117 0M186 0V110M253 0V110M287 0L344 57M0 57H344M276 110L344 42" fill="none" stroke="var(--surface)" strokeWidth="8" />
      <path d={route} fill="none" stroke="var(--soft)" strokeWidth="4" strokeDasharray="5 5"/>
      <motion.path d={route} fill="none" stroke="var(--point)" strokeWidth="7" strokeLinecap="round"
        initial={false} animate={{ pathLength: count / 20 }} transition={{ duration: .16 }} />
      <circle cx="19" cy="87" r="7" fill="var(--point)" stroke="var(--surface)" strokeWidth="3" />
      <path d="M325 82V49h15l-5 6 5 6h-15" stroke="var(--ink)" strokeWidth="3" fill="#ffc34d" />
    </svg>
    <label htmlFor="coverage">코스 일치율 <b>{count * 5}%</b></label>
    <input id="coverage" type="range" min="0" max="20" value={count} aria-valuetext={count * 5 + "%"} onChange={e => setCount(e.target.valueAsNumber)}/>
    <strong role="status">{passes ? "인증 통과" : "인증 실패"} · 85% 이상이면 순위에 반영됩니다.</strong>
  </>;
}

function Share() {
  const [pending, setPending] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const urls = ["github.com", "react.dev"];
  return <>
    <p>맴매가 닫혀 있을 때 링크를 두 번 공유하면 마지막 주소만 남습니다.</p>
    <div className="actions">
      {urls.map(url => <button key={url} onClick={() => setPending(url)}><Share2 size={16} />{url} 공유</button>)}
    </div>
    <div role="status" className="buffer">
      <p>공유 공간 <b>{pending || "비어 있음"}</b></p>
      <p>맴매에 저장한 주소 <b>{saved.join(", ") || "없음"}</b></p>
    </div>
    <div className="actions">
      <button disabled={!pending} onClick={() => { setSaved([...saved, pending]); setPending(""); }}>맴매 열어 저장하기</button>
      <button aria-label="공유 예시 초기화" onClick={() => { setPending(""); setSaved([]); }}><RotateCcw size={17}/></button>
    </div>
  </>;
}

function Hashtags() {
  const [value, setValue] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const tag = value.trim().replace(/^#+/, "");
  const full = tags.length >= 10;
  const duplicate = tags.includes(tag);
  const canAdd = !!tag && !duplicate && !full;
  const add = () => {
    if (!canAdd) return;
    setTags([...tags, tag]);
    setValue("");
  };
  return <>
    <p>‘축제’를 입력하고 Enter를 눌러 보세요. 마지막 글자가 중복되지 않고 태그가 한 번만 추가됩니다.</p>
    <div className="actions">
      <input aria-label="새 해시태그" placeholder="예) 한강" maxLength={20} value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === "Enter") add();
          if (e.key === "Backspace" && !value) setTags(tags.slice(0, -1));
        }}/>
      <button disabled={!canAdd} onClick={add}><Check size={18}/>추가</button>
    </div>
    <div className="actions" aria-live="polite">
      {tags.map(t => <button key={t} aria-label={t + " 삭제"} onClick={() => setTags(tags.filter(i => i !== t))}>#{t}<X size={14}/></button>)}
    </div>
    <p className="tag-status" role="status">{tags.length}/10개 · {full ? "태그를 하나 지우면 새로 추가할 수 있습니다." : duplicate ? "이미 추가한 태그입니다." : "최대 10개까지 추가할 수 있습니다."}</p>
  </>;
}

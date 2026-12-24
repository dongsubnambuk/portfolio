import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, Search, X } from "lucide-react";
import { searchProjects } from "../data/search";

export function Finder({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { pathname, state } = useLocation();
  const results = searchProjects(query);

  useEffect(() => {
    dialog.current?.close();
    function shortcut(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      if (document.querySelector("dialog[open]")) return;
      dialog.current?.showModal();
      input.current?.focus();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [dialog, pathname]);

  return (
    <dialog className="finder" ref={dialog} aria-label="프로젝트 검색"
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onClose={() => setQuery("")}>
      <div onKeyDown={e => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          dialog.current?.close();
          return;
        }
        const links = Array.from(e.currentTarget.querySelectorAll("a"));
        const index = links.findIndex(a => a === document.activeElement);
        if (e.key === "Enter" && e.target === input.current) {
          // 닫힌 뒤 포커스를 돌려받은 검색 버튼이 동일한 Enter로 다시 열리지 않게 한다.
          e.preventDefault();
          links[0]?.click();
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = index + (e.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}>
        <div className="search-field">
          <Search size={21} aria-hidden />
          <input ref={input} type="search" aria-label="검색어" placeholder="프로젝트·기술 검색" value={query} onChange={e => setQuery(e.target.value)} />
          <button className="icon-button" aria-label="검색 닫기" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <span className="sr" role="status">검색 결과 {results.length}개</span>
        <ul className="results" key={query}>
          {results.map(r => <li key={r.href}>
            <Link to={r.href} state={r.href.split("#")[0] === pathname ? state : undefined}
              onClick={e => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) dialog.current?.close();
              }} viewTransition>
              <span><strong>{r.title}</strong>{r.topic && <span className="result-topic"> · {r.topic}</span>}<small>{r.description}</small></span><ArrowUpRight size={18} />
            </Link>
          </li>)}
          {!results.length && <li className="empty">검색 결과가 없습니다. 프로젝트 이름이나 기술을 입력해 보세요.</li>}
        </ul>
      </div>
    </dialog>
  );
}

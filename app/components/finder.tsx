import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, Search, X } from "lucide-react";
import { MENU, casesOf } from "../data/menu";

const entries = MENU.flatMap((p) => {
  const base = "/work/" + p.slug;
  return [
    { href: base, title: p.name, description: p.description, keywords: [p.groupTitle, p.context, ...p.tools, p.scope].join(" ") },
    ...casesOf(p.slug).map(n => ({ href: base + "/" + n.slug, title: n.title, description: p.name, keywords: n.topic })),
  ];
});
const normalize = (s: string) => s.toLowerCase().replace(/\s/g, "");

export function Finder({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();
  const results = entries.filter(e => query.trim()
    ? normalize([e.title, e.description, e.keywords].join(" ")).includes(normalize(query))
    : e.href.split("/").length === 3);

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
    <dialog className="finder" ref={dialog} aria-label="프로젝트와 개발 사례 검색"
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
        if (e.key === "Enter" && e.target === input.current) links[0]?.click();
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = index + (e.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}>
        <div className="search-field">
          <Search size={21} aria-hidden />
          <input ref={input} type="search" aria-label="검색어" placeholder="프로젝트, 기술, 개발 사례 검색…" value={query} onChange={e => setQuery(e.target.value)} />
          <button className="icon-button" aria-label="검색 닫기" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <ul className="results" key={query}>
          {results.map(r => <li key={r.href}>
            <Link to={r.href} onClick={() => dialog.current?.close()} viewTransition>
              <span><strong>{r.title}</strong><small>{r.description}</small></span><ArrowUpRight size={18} />
            </Link>
          </li>)}
          {!results.length && <li className="empty" role="status">검색 결과가 없습니다. 프로젝트 이름이나 기술을 입력해 보세요.</li>}
        </ul>
      </div>
    </dialog>
  );
}

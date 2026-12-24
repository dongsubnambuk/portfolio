import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, Search, X } from "lucide-react";
import { notesOf } from "../data/site";
import { projects } from "../data/atlas";

const keywordsFor = (p: typeof projects[number]) => {
  if ("chapters" in p) return p.chapters.flatMap(c => [c.topic, c.headline, c.context, ...c.steps.flat(), c.outcome]);
  const s = p.story;
  return [s.headline, s.topic, s.problem, s.cause, s.strategy, ...s.steps.flat(), ...s.results];
};

const entries = projects.map(p => ({
  href: "/work/" + p.slug,
  title: p.name,
  description: p.description,
  keywords: [p.groupTitle, p.context, ...p.tools, p.scope, ...keywordsFor(p), p.service, ...notesOf(p.slug).map(note => note.topic)].join(" "),
}));
const normalize = (s: string) => s.toLowerCase().replace(/\s/g, "");

export function Finder({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();
  const results = entries.filter(e => query.trim()
    ? normalize([e.title, e.description, e.keywords].join(" ")).includes(normalize(query))
    : true);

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
        if (e.key === "Enter" && e.target === input.current) links[0]?.click();
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = index + (e.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}>
        <div className="search-field">
          <Search size={21} aria-hidden />
          <input ref={input} type="search" aria-label="검색어" placeholder="프로젝트, 기술, 해결한 문제 검색…" value={query} onChange={e => setQuery(e.target.value)} />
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

import { Search, Moon, Sun, ArrowUpRight } from "lucide-react";
import { Finder } from "./components/finder";
import { arrivalBoot } from "./arrival-boot";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import type { ReactNode } from "react";
import { site } from "./data/site";
import "@fontsource-variable/manrope";
import "./styles.css";
import "./studio.css";
import "./routes/atlas.css";
import "./routes/arrival.css";

export const links = () => [
  { rel: "icon", href: import.meta.env.BASE_URL + "favicon.svg?v=2", type: "image/svg+xml" },
  { rel: "preload", href: import.meta.env.BASE_URL + "fonts/portfolio-subset.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f7f7f5" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: `try {
          if (localStorage.getItem("theme") !== "day") {
            document.documentElement.dataset.theme = "night";
            document.querySelector('meta[name="theme-color"]').content = "#0e1012";
          }
        } catch {}` }} />
        <script dangerouslySetInnerHTML={{ __html:arrivalBoot }}/>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const [dark, setDark] = useState(true);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "night"); }, []);
  const search = () => dialog.current?.showModal();
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", pathname === "/" ? "#0a0b0d" : dark ? "#0e1012" : "#f7f7f5");
  }, [dark,pathname]);
  const toggleTheme = () => {
    const theme = dark ? "day" : "night";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem("theme", theme); } catch { /* 저장을 차단한 경우 현재 탭에만 적용 */ }
  };

  // 화면을 옮기면 새 제목으로 포커스를 보내 현재 위치를 알린다.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!location.hash) document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [pathname]);

  const out = <><a href={site.github} target="_blank" rel="noreferrer">GitHub<span className="sr"> 새 창</span></a><a href={site.blog} target="_blank" rel="noreferrer">블로그<span className="sr"> 새 창</span></a></>;
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <header className="top" data-home={pathname === "/"}>
        <Link className="brand" aria-label="서동섭 홈" to="/" viewTransition>
          <svg className="mark" viewBox="0 0 40 40" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
            <path d="M20 14C34 14 44 22 35 30S14 26 8 16 9 1 18 4 28 18 24 28 12 40 6 33 6 14 20 14Z"/>
          </svg>
          <span>서동섭</span>
          {pathname === "/" ? <span lang="en" className="role">Dongseop Seo</span> : <span className="role">웹·앱 개발자</span>}
        </Link>
        <nav aria-label="메뉴">
          <NavLink to="/work" viewTransition>프로젝트</NavLink>
          <NavLink to="/profile" viewTransition>이력</NavLink>
          <a className="external" href={site.blog} target="_blank" rel="noreferrer">블로그 <ArrowUpRight size={15}/><span className="sr"> 새 창</span></a>
          <a className="external" href={site.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/><span className="sr"> 새 창</span></a>
        </nav>
        <div className="tools">
          <button className="icon-button" aria-label="검색" aria-keyshortcuts="Control+k Meta+k" title="검색 (Ctrl+K)" onClick={search}><Search size={21} /></button>
          {pathname !== "/" && <button className="icon-button" aria-label={dark ? "밝은 테마" : "어두운 테마"} onClick={toggleTheme}>{dark ? <Sun size={21} /> : <Moon size={21} />}</button>}
        </div>
      </header>
      <Finder dialog={dialog} />
      <Outlet />
      <footer className="end">
        <Link to="/profile" viewTransition>{site.name} 이력 <ArrowUpRight size={16}/></Link>
        <p className="out">{out}</p>
      </footer>
    </MotionConfig>
  );
}

export function HydrateFallback() {
  return <main id="main" className="plain"><h1>페이지를 불러오고 있습니다.</h1></main>;
}

export function ErrorBoundary() {
  return (
    <main id="main" className="plain">
      <h1>화면을 열지 못했습니다.</h1>
      <p>새로고침해도 같은 화면이 나오면 첫 화면에서 다시 들어와 주세요.</p>
      <a className="more" href={import.meta.env.BASE_URL}>첫 화면으로 이동</a>
    </main>
  );
}

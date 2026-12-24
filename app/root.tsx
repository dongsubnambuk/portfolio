import { Search, Moon, Sun, ArrowUpRight } from "lucide-react";
import { Finder } from "./components/finder";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import type { ReactNode } from "react";
import { site } from "./data/site";
import "@fontsource-variable/manrope";
import "./styles.css";
import "./studio.css";
// 뒤로 가기에서 스크롤 복원 전에 홈의 각 지점 높이가 정해져 있어야 한다.
import "./routes/atlas.css";

export const links = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "preload", href: "/fonts/portfolio-subset.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#070e19" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: `try {
          if (localStorage.getItem("theme") !== "day") {
            document.documentElement.dataset.theme = "night";
            document.querySelector('meta[name="theme-color"]').content = "#070e19";
          }
        } catch {}` }} />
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", pathname === "/" || dark ? "#070e19" : "#fafaf9");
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
          <img src="/favicon.svg" width="38" height="38" alt="" /><span>서동섭</span><span className="role">웹·앱 개발자</span>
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
      {pathname !== "/" && <footer className="end">
        <p>{site.name}</p>
        <p className="out">{out}</p>
      </footer>}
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
      <a className="more" href="/">첫 화면으로 이동</a>
    </main>
  );
}

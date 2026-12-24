import { Search, Moon, Sun, ArrowUpRight } from "lucide-react";
import { Finder } from "./components/finder";
import { arrivalBoot } from "./arrival-boot";
import { MotionConfig } from "motion/react";
import { useEffect, useRef } from "react";
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation, useMatch, useNavigationType } from "react-router";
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

// Apply the saved palette before styles load, including on direct links.
const bootTheme = `(()=>{
  let theme="night";
  try { if(localStorage.getItem("theme")==="day") theme="day"; } catch {}
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]').content=theme==="day"?"#f7f7f5":"#0e1012";
})()`;

function setTheme(theme: "day" | "night") {
  const root = document.documentElement;
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--canvas").trim());
}

function ThemeToggle() {
  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key === "theme" || e.key === null) setTheme(e.newValue === "day" ? "day" : "night");
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const toggle = () => {
    const theme = document.documentElement.dataset.theme === "night" ? "day" : "night";
    setTheme(theme);
    try { localStorage.setItem("theme", theme); } catch { /* 저장을 차단한 경우 현재 탭에만 적용 */ }
  };
  return <button className="icon-button theme-toggle" onClick={toggle} type="button">
    <span className="to-day" title="밝은 테마"><Sun size={21} aria-hidden /><span className="sr">밝은 테마</span></span>
    <span className="to-night" title="어두운 테마"><Moon size={21} aria-hidden /><span className="sr">어두운 테마</span></span>
  </button>;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f7f7f5" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: bootTheme }} />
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
  const location = useLocation();
  const { pathname, hash } = location;
  const action = useNavigationType();
  const onProfile = useMatch("/profile");
  const previous = useRef(location);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = () => dialog.current?.showModal();

  useEffect(() => {
    const last = previous.current;
    previous.current = location;
    const listing = pathname === "/" || pathname === "/work";
    const returning = listing && action === "POP" && last.pathname.startsWith("/work/");
    const id = returning ? last.pathname.split("/")[2] : hash.slice(1);
    const target = id && document.getElementById(id);
    if (target) {
      const focus = target.querySelector<HTMLElement>(".feature-link") ?? target;
      focus.focus({ preventScroll: true });
      // 브라우저가 복원한 위치는 유지하되, 목록이 달라져 카드가 가려진 경우에만 보정한다.
      if (returning) {
        const rect = focus.getBoundingClientRect();
        if (rect.bottom < (document.querySelector(".top")?.clientHeight ?? 0) || rect.top >= innerHeight)
          focus.scrollIntoView({ block: "nearest" });
      }
    } else if (last.pathname !== pathname || (last.hash && !hash)) {
      document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    }
  }, [location, action, pathname, hash]);

  const out = <><a href={site.github} target="_blank" rel="noreferrer">GitHub<span className="sr"> 새 창</span></a><a href={site.blog} target="_blank" rel="noreferrer">블로그<span className="sr"> 새 창</span></a></>;
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <header className="top" data-home={pathname === "/"}>
        <Link className="brand" aria-label="서동섭 홈" to="/" viewTransition>
          <svg className="mark" viewBox="0 0 36 32" width="36" height="32" fill="none" aria-hidden>
            <path d="m11 8-8 8 8 8m14-16 8 8-8 8" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round"/>
            <path fill="var(--signal)" d="M20 4h4l-8 24h-4z"/>
          </svg>
          <span>서동섭</span><span className="role" lang="en">Dongseop Seo</span>
        </Link>
        <nav aria-label="메뉴">
          <NavLink to="/work" viewTransition>프로젝트</NavLink>
          <NavLink to="/profile" viewTransition>이력</NavLink>
          <a className="external" href={site.blog} target="_blank" rel="noreferrer">블로그 <ArrowUpRight size={15}/><span className="sr"> 새 창</span></a>
          <a className="external" href={site.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/><span className="sr"> 새 창</span></a>
        </nav>
        <div className="tools">
          <button className="icon-button" aria-label="검색" aria-keyshortcuts="Control+k Meta+k" title="검색 (Ctrl+K)" onClick={search}><Search size={21} /></button>
          <ThemeToggle />
        </div>
      </header>
      <Finder dialog={dialog} />
      <Outlet />
      <footer className="end">
        <Link to={onProfile ? "/" : "/profile"} viewTransition>{site.name} {onProfile ? "홈" : "이력"} <ArrowUpRight size={16}/></Link>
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
      <ThemeToggle />
      <h1>화면을 열지 못했습니다.</h1>
      <p>새로고침해도 같은 화면이 나오면 첫 화면에서 다시 들어와 주세요.</p>
      <a className="more" href={import.meta.env.BASE_URL}>첫 화면으로 이동</a>
    </main>
  );
}

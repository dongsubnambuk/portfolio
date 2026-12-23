import { useEffect, useRef } from "react";
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import type { ReactNode } from "react";
import { site } from "./data/site";
import { DemoProvider } from "./demos/context";
import "./styles.css";

export const links = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "preload", href: "/fonts/portfolio-subset.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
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

  // 화면을 옮기면 새 제목으로 포커스를 보내 현재 위치를 알린다.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [pathname]);

  // 화면에 들어온 요소에 한 번만 표시를 남겨 등장 동작을 시작한다.
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12%" });
    document.querySelectorAll("[data-reveal]:not(.in)").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <DemoProvider>
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <nav className="dock" aria-label="주 메뉴">
        <Link className="brand" to="/" viewTransition aria-current={pathname === "/" ? "page" : undefined}>{site.name}</Link>
        <Link to="/#projects" viewTransition aria-current={pathname.startsWith("/work/") ? "page" : undefined}>프로젝트</Link>
        <NavLink to="/notes" viewTransition>푼 문제</NavLink>
        <NavLink to="/profile" viewTransition>이력</NavLink>
      </nav>
      <Outlet />
      <footer className="foot">
        <a href={site.github} target="_blank" rel="noreferrer">GitHub<span className="sr"> 새 창</span></a>
        <a href={site.blog} target="_blank" rel="noreferrer">블로그<span className="sr"> 새 창</span></a>
        <small>{site.name}, {site.title}</small>
      </footer>
    </DemoProvider>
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
      <a className="more" href="/">프로젝트로 이동</a>
    </main>
  );
}

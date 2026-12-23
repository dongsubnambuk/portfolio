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
        <meta name="theme-color" content="#0c1a3a" />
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
  // 같은 프로젝트 안에서 볼 문제만 바꿀 때는 포커스를 옮기지 않는다.
  const place = pathname.split("/").slice(1, 3).join("/");
  const first = useRef(true);

  // 화면을 옮기면 새 제목으로 포커스를 보내 현재 위치를 알린다.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!location.hash) document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [place]);

  const out = <><a href={site.github} target="_blank" rel="noreferrer">GitHub<span className="sr"> 새 창</span></a><a href={site.blog} target="_blank" rel="noreferrer">블로그<span className="sr"> 새 창</span></a></>;
  return (
    <DemoProvider>
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <header className="top" data-dark={pathname === "/" || pathname.startsWith("/ai")}>
        <Link className="brand" to="/" viewTransition aria-current={pathname === "/" ? "page" : undefined}>{site.name}</Link>
        <nav aria-label="메뉴">
          <Link to="/#work" aria-current={place.startsWith("work") ? "true" : undefined}>프로젝트</Link>
          <NavLink to="/ai" viewTransition><span className="long">AI와 일하는 방식</span><span className="short" aria-hidden="true">AI</span></NavLink>
          <NavLink to="/profile" viewTransition>이력</NavLink>
        </nav>
        <p>{out}</p>
      </header>
      <Outlet />
      <footer className="end">
        {place.startsWith("profile") ? <p>{site.name}, {site.title}</p> : <p>경력과 수상, 논문은 <Link className="more" to="/profile" viewTransition>이력</Link>에 정리했습니다.</p>}
        <p className="out">{out}</p>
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
      <a className="more" href="/">첫 화면으로 이동</a>
    </main>
  );
}

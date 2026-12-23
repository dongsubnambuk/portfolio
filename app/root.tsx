import { useEffect, useRef, useState } from "react";
import { Link, Links, Meta, NavLink, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import type { ReactNode } from "react";
import { MENU } from "./data/menu";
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
  // 같은 프로젝트 안에서 볼 것만 바꿀 때는 포커스를 옮기지 않는다.
  const place = pathname.split("/").slice(1, 3).join("/");
  const first = useRef(true);
  const [peek, setPeek] = useState("");

  // 화면을 옮기면 새 제목으로 포커스를 보내 현재 위치를 알린다.
  useEffect(() => {
    setPeek("");
    if (first.current) { first.current = false; return; }
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [place]);

  return (
    <DemoProvider>
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <div className="shell" data-home={pathname === "/"}>
        <header className="bar">
          <Link className="brand" to="/" viewTransition aria-current={pathname === "/" ? "page" : undefined}><b>{site.name}</b><span>{site.title}</span></Link>
          <a className="jump" href="#list">프로젝트</a>
        </header>
        <div className="rail" id="list">
          <nav aria-label="프로젝트" onMouseLeave={() => setPeek("")} onBlur={() => setPeek("")}>
            <ul>{MENU.map((m) => (
              <li key={m.slug}>
                <Link to={`/work/${m.slug}`} viewTransition aria-current={place === `work/${m.slug}` ? "page" : undefined} onMouseEnter={() => setPeek(m.slug)} onFocus={() => setPeek(m.slug)}>
                  <b>{m.name}</b><small>{m.where}</small>
                </Link>
              </li>
            ))}</ul>
          </nav>
          <div className="also">
            <nav aria-label="소개"><NavLink to="/ai" viewTransition>AI와 일하는 방식</NavLink><NavLink to="/profile" viewTransition>이력</NavLink></nav>
            <p><a href={site.github} target="_blank" rel="noreferrer">GitHub<span className="sr"> 새 창</span></a><a href={site.blog} target="_blank" rel="noreferrer">블로그<span className="sr"> 새 창</span></a></p>
          </div>
        </div>
        <Outlet context={peek} />
      </div>
    </DemoProvider>
  );
}

export function HydrateFallback() {
  return <main id="main" className="pane plain"><h1>페이지를 불러오고 있습니다.</h1></main>;
}

export function ErrorBoundary() {
  return (
    <main id="main" className="pane plain">
      <h1>화면을 열지 못했습니다.</h1>
      <p>새로고침해도 같은 화면이 나오면 첫 화면에서 다시 들어와 주세요.</p>
      <a className="more" href="/">첫 화면으로 이동</a>
    </main>
  );
}

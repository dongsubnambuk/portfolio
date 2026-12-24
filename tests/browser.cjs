// 빌드 결과를 실제 브라우저로 확인한다. 먼저 `npm run preview`를 실행한다.
const { chromium } = require("playwright");
const site = require("../app/data/site-data.json");
const B = process.env.BASE ?? "http://localhost:4173";
const OUT = process.env.OUT;
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

(async () => {
  const b = await chromium.launch();
  const open = async (w, h, path = "/", opts = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, ...opts });
    const p = await c.newPage();
    p.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && fails.push(`${path} console: ${m.text().slice(0, 300)}`));
    // 전체 화면 캡처가 창 크기를 바꾸면 브라우저가 화면 전환 효과만 취소한다. 이동 자체는 아래에서 따로 확인한다.
    p.on("pageerror", (e) => !/^Transition was aborted/.test(e.message) && fails.push(`${path} error: ${e.message.slice(0, 300)}`));
    await p.goto(B + path, { waitUntil: "networkidle" });
    return p;
  };
  const has = async (p, t, m) => { try { await p.getByText(t).first().waitFor({ timeout: 2500 }); } catch { fails.push(`${m}: '${t}' 없음`); } };
  const click = (p, n) => p.getByRole("button", { name: n }).first().click();
  const shot = (p, n, fullPage = false) => OUT && p.screenshot({ path: `${OUT}/${n}.png`, fullPage, animations: "disabled" });
  const greeting = site.name;
  const intro = site.intro;
  const featured = site.projects.filter(p => ["farmtalk", "diary", "dallimo"].includes(p.slug));
  const simulation = ".calls-art,.show,.lab,.remote,.ver,input[type=range]";

  const PATHS = ["/", "/work", "/ai", "/profile", ...site.projects.map((p) => `/work/${p.slug}`), ...site.notes.map((n) => `/work/${n.project}/${n.slug}`)];

  // JS 없이도 본문과 제목이 들어 있는가
  const html = async () => {
    const titles = new Set();
    for (const [path, h1, text] of [
      ...site.projects.map((p) => [`/work/${p.slug}`, p.name, p.scope]),
      ...site.notes.flatMap((n) => {
        if (n.summary) return [[`/work/${n.project}/${n.slug}`, n.project === "farmtalk" ? "팜톡톡" : "영농일지", `id="${n.slug === "toggle" ? "motor" : n.slug}"`]];
        const copy = [n.story[2], n.chapters.at(-1).body.at(-1), ...(n.checked ?? []), ...(n.left ? [n.left] : []), ...(n.ways ?? []).map((w) => w.why)];
        return copy.map((t) => [`/work/${n.project}/${n.slug}`, n.title.split(" ")[0], t]);
      }),
      ["/", greeting, intro], ...site.projects.map((p) => ["/work", p.name, p.description]), ["/ai", "직접 확인합니다", "수정안의 전제를 직접 확인했습니다"], ...featured.filter(p => p.period).map(p => ["/profile", "이력", p.scope]),
    ]) {
      const r = await fetch(B + path); const raw = await r.text(); const t = raw + raw.replace(/<!-- -->|<\/?(?:mark|span)[^>]*>/g, "");
      ok(r.status === 200 && t.includes(h1) && t.includes(text) && t.includes('lang="ko"'), `${path} 정적 본문 ${text.slice(0, 20)}`);
    }
    for (const u of PATHS) titles.add((await (await fetch(B + u)).text()).match(/<title>(.*?)<\/title>/)?.[1]);
    ok(titles.size === PATHS.length, `고유 제목 ${titles.size}/${PATHS.length}`);
    for (const slug of ["dallimo", "haeum", "reload"]) {
      const path = `/work/${slug}/try`;
      const r = await fetch(B + path);
      const text = await r.text();
      ok(r.status === 200 && text.includes(site.projects.find((p) => p.slug === slug).description) && !text.includes(`href="${path}"`), `${path} 프로젝트 소개 표시`);
    }
    ok((await fetch(B + "/work/none")).status === 404, "404 상태");
    for (const name of ["alarm", "chat", "control", "env", "home", "tablet"]) {
      for (const size of [480, 960]) {
        ok((await fetch(`${B}/media/farmtalk-${name}-${size}.webp`)).status === 404, "회사 캡처 원본 비공개");
      }
    }
  };

  // 첫 화면에서 프로젝트로 들어가 사례를 읽고 다른 프로젝트로 건너간다
  const walk = async (w, h, tag) => {
    const p = await open(w, h);
    ok(await p.getByRole("heading", { level: 1, name: /서동섭.*프론트엔드 개발자/ }).isVisible(), `${tag} 인사말`);
    ok(await p.locator(".hero-copy").textContent() === intro, `${tag} 개발 방식 소개`);
    ok(await p.locator(".hero-copy").evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight), `${tag} 첫 화면에서 소개 전체 확인`);
    ok(await p.locator(".feature").count() === featured.length, tag + " 홈 프로젝트");
    await p.locator(".play-art").waitFor();
    await p.waitForTimeout(1200);
    await click(p,"모션 일시정지");
    ok(await p.locator("canvas").isVisible(), tag + " 입체 그래픽");
    await shot(p, tag + "-home");
    await click(p, "격자 보기");
    ok(await p.locator(".grid-art").getAttribute("aria-pressed") === "true", tag + " 정지 중 격자 전환");
    await click(p, "격자 보기");
    ok(await p.locator(".grid-art").getAttribute("aria-pressed") === "false", tag + " 표면 복원");
    await click(p, "밝은 테마");
    ok(await p.evaluate(() => getComputedStyle(document.querySelector(".opening")).backgroundColor === getComputedStyle(document.body).backgroundColor && localStorage.getItem("theme") === "day"), tag+" 홈까지 밝은 테마 적용");
    await click(p, "어두운 테마");
    ok(await p.locator(".jump").evaluate(e=>e.offsetHeight <= 46), tag + " 첫 화면 링크 한 줄 표시");
    if (tag === "d") {
      await p.setViewportSize({width:320,height:568});
      ok(await p.locator(".sculpture").evaluate(e=>{
        const box=e.getBoundingClientRect();
        return Math.abs(box.left + box.width/2 - innerWidth/2) < 2 && box.top >= document.querySelector(".jump").getBoundingClientRect().bottom - 2;
      }), "모바일로 전환해도 그래픽이 프로젝트 버튼 아래에 정렬됨");
      await p.setViewportSize({width:w,height:h});
    }
    await click(p,"모션 재생");
    await p.evaluate(()=>scrollTo(0,120));
    ok(await p.locator(".title-line:first-child").evaluate(e=>getComputedStyle(e).translate==="none" && getComputedStyle(e).transform==="none"), tag+" 스크롤 중 이름 고정");
    await p.evaluate(()=>scrollTo(0,0));
    await click(p, "검색");
    const search = p.getByRole("searchbox");
    await search.fill("유비엔");
    await p.locator(".results li").nth(2).waitFor({state:"detached"});
    ok((await p.locator(".results strong").allTextContents()).join(",") === "팜톡톡,영농일지", tag + " 회사명으로 검색");
    await search.fill("GPS");
    await has(p.locator("dialog[open]"), "달리모", tag);
    ok(await p.locator(".results a").count() === 1, tag+" 검색 결과는 프로젝트별 한 건");
    await p.keyboard.press("Escape");
    await p.locator(".jump").click();
    await p.waitForFunction(() => Math.abs(document.querySelector("#projects").getBoundingClientRect().top - document.querySelector(".top").getBoundingClientRect().bottom) <= 2);
    ok((await p.locator('[data-group=company] h4').allTextContents()).join(",") === "팜톡톡,영농일지",tag+" 홈 회사 작업");
    ok(await p.locator(".feature details,.feature summary").count() === 0,tag+" 숨겨진 설명 없음");
    for (const item of featured) {
      const row = p.locator("#"+item.slug);
      ok(await row.locator("a").count() === 1 && await row.locator("a").getAttribute("href")==="/work/"+item.slug,tag+" "+item.name+" 링크 통합");
      ok(await row.locator(".project-description").isVisible() && await row.locator(".card-story").isVisible(),tag+" "+item.name+" 서비스와 사례 표시");
    }
    await shot(p, tag + "-work");
    await has(p.locator("#dallimo .card-story"), "0.34초", tag+" 대표 성과");
    ok(await p.locator(".all-work").getAttribute("href")==="/work",tag+" 전체 프로젝트 진입");
    await p.locator("#farmtalk .card-story").click();
    await p.waitForURL("**/work/farmtalk");
    await p.locator(".work-back").click();
    await p.waitForURL("**/#farmtalk");
    await p.locator(".top nav").getByRole("link",{name:"프로젝트",exact:true}).click(); await p.waitForURL("**/work");
    await p.locator(".directory").waitFor();
    for (const item of site.projects) await has(p.locator("#"+item.slug+" .card-story"),item.scope,tag+" 목록 담당 범위");
    ok(await p.locator(".directory").getAttribute("data-layout") === "list", tag + " 기본 목록 보기");
    await click(p,"밝은 테마");
    await p.locator("html[data-theme=day]").waitFor();
    await click(p,"어두운 테마");
    const filters = p.getByRole("navigation", { name: "프로젝트 구분" });
    for (const [label,count] of [["회사",2],["개인",1],["팀",5],["전체",8]]) {
      await filters.getByRole("link",{ name: new RegExp(label) }).click();
      await p.waitForFunction(n => document.querySelectorAll(".project-list .project-card").length === n, count);
    }
    await p.getByRole("link", { name:"목록 보기" }).click();
    await p.locator('[data-layout="list"]').waitFor();
    const company = p.getByRole("region", {name:/회사 프로젝트.*유비엔/});
    ok((await company.locator("h3").allTextContents()).join(",") === "팜톡톡,영농일지", tag + " 회사 목록 구분");
    await p.getByRole("link", { name:"그림 보기" }).click();
    await p.locator('[data-layout="grid"]').waitFor();
    ok(await company.locator(".project-card").count() === 2, tag + " 회사 그림 구분");
    await shot(p, `${tag}-projects`);
    await p.locator('.project-card[href="/work/farmtalk"]').click(); await p.waitForURL("**/work/farmtalk");
    ok(await p.waitForFunction(() => document.activeElement?.tagName === "H1" && document.activeElement.textContent === "팜톡톡", null, { timeout: 2500 }).then(() => true, () => false), `${tag} 제목 포커스`);
    ok(await p.locator(".company-work article").count()>=5 && !await p.locator(".company-work a, .company-work details").count(),tag+" 팜톡톡 기여를 접지 않고 한 페이지에 표시");
    for(const [id, text] of [["release","WebView"],["motor","실제 작동 상태"],["speech","MediaSource"],["alerts","트랜잭션"],["global","센서 ID"]]) {
      await has(p.locator("#"+id),text,tag+" 팜톡톡 "+id);
    }
    ok(await p.locator(".work-overview").isVisible() && !await p.locator(".gallery,.sheet").count(), tag+" 회사 공개 요약");
    await shot(p, tag+"-company");
    await p.goto(B+"/work/farmtalk/toggle",{waitUntil:"networkidle"});
    await p.locator("#motor h2").waitFor();
    ok(await p.locator("#motor").evaluate(e=>e.getBoundingClientRect().top < innerHeight),tag+" 기존 주소에서 원격제어로 이동");
    await p.getByRole("link", { name: "AI와 함께 고친 과정 보기" }).click(); await p.waitForURL("**/ai"); await click(p, /수정안의 전제/); await has(p, "수정안이 가정한 동작과 실제 동작 사이에 차이가 있었습니다.", tag); await shot(p, `${tag}-ai`, true);
    ok(await p.getByRole("link", { name: "달리모 순위 보기" }).getAttribute("href") === "/work/dallimo/ranking", `${tag} 관련 사례 링크`);
    await p.getByRole("link", { name: "팜톡톡 개발 사례" }).click(); await p.waitForURL("**/farmtalk/toggle");
    await p.locator("#motor h2").waitFor();
    await p.locator(".next").click(); await p.waitForURL("**/diary");
    ok(await p.locator(simulation).count() === 0, `${tag} 영농일지 슬라이더와 전후 전환 없음`);
    await has(p.locator(".project-story"),"날짜별 개수와 미리보기",tag);
    for (const [id, text] of [["embed","iframe"],["refresh","Promise"],["voice","MediaRecorder"],["feed","커서"],["export","PDF"]]) {
      await has(p.locator("#"+id),text,tag+" 영농일지 "+id);
    }
    await has(p.locator("#calendar .implementation"),"AbortController",tag+" 월 이동 시 요청 취소");
    await has(p.locator("#calendar .implementation"),"요청 번호",tag+" 늦은 응답 처리");
    ok(await p.locator(".project-story tbody tr").count()===3,tag+" 영농일지 전후 비교");
    await p.locator(".next").click(); await p.waitForURL("**/work/dallimo");
    await has(p.locator(".project-story"),"0.34초",tag);
    await has(p.locator(".implementation"),"트랜잭션",tag+" 최고 기록 갱신 방식");
    await p.goto(B+"/work/dallimo/ranking",{waitUntil:"networkidle"});
    await p.locator(".case-reading .bars").waitFor(); await shot(p, tag+"-case");
    await p.locator(".top nav").getByRole("link", { name: "프로젝트" }).click(); await p.waitForURL("**/work");
    await p.getByRole("navigation", { name: "프로젝트 구분" }).getByRole("link", { name: /팀/ }).click(); await p.waitForURL("**/work?group=team");
    await p.locator(".top nav").getByRole("link", { name: "이력" }).click(); await p.waitForURL("**/profile"); await has(p, "정보처리기사", tag); await shot(p, `${tag}-profile`, true);
    ok((await p.locator(".profile-cover").getAttribute("src")).endsWith("code-mark.webp") && await p.locator(".resume h2 svg").count() === 6, tag+" 이력 심벌 및 항목 아이콘");
    await p.goto(B + "/work/none", { waitUntil: "networkidle" }); await has(p, "없는 페이지입니다.", "404 화면");
  };

  const gallery = async (w, h) => {
    const p = await open(w, h, "/work/dallimo", { reducedMotion: "reduce" });
    await click(p, "러닝 기록 크게 보기"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); ok(await p.locator("dialog[open] figcaption").innerText() === "코스별 순위", "갤러리 넘기기"); ok(await p.locator("dialog[open] .sample").isVisible() && await p.locator(".gallery header .sample").isVisible(), "예시 데이터 표시"); await p.keyboard.press("Escape"); ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-label")) === "러닝 기록 크게 보기", "갤러리 포커스 복귀");
  };

  // 가로 넘침, 작은 클릭 영역, 명도 대비. 683px은 1366px 화면의 200% 확대와 같다.
  const layout = async (w) => {
    const p = await open(w, 800, "/", { reducedMotion: "reduce" });
    for (const path of PATHS) {
      await p.goto(B + path, { waitUntil: "networkidle" });
      ok(await p.locator(simulation).count() === 0, `${w} ${path} 체험 없음`);
      await p.evaluate(async () => { for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => {}); } });
      await p.waitForTimeout(150);
      const inspect = () => p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const seen = (e) => e.getClientRects().length && !e.closest(".sr,.skip,dialog,.thumb,[inert]");
        const name = (e) => `${e.tagName}.${e.className?.baseVal ?? e.className} ${e.textContent.slice(0, 16)}`;
        const over = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest("svg,.rail .track") && e.getBoundingClientRect().right > W + 1).map(name);
        const small = [...document.querySelectorAll("a,button,select,summary")].filter((e) => seen(e) && e.getBoundingClientRect().height < 43.5 && !e.closest("h1")).map(name);
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const low = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest("svg") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((e) => {
          const layers = []; // 반투명 배경은 뒤 색과 섞어서 잰다.
          for (let q = e; q; q = q.parentElement) { const v = getComputedStyle(q).backgroundColor.match(/[\d.]+/g).map(Number); layers.push(v); if ((v[3] ?? 1) === 1) break; }
          const bg = `rgb(${layers.reverse().reduce((base, v) => base.map((b, i) => b + (v[i] - b) * (v[3] ?? 1)), [255, 255, 255]).join(",")})`;
          const [a, z] = [lum(getComputedStyle(e).color), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (z + 0.05) < 4.5;
        }).map(name);
        const warped = [...document.images].filter((i) => seen(i) && getComputedStyle(i).objectFit !== "cover" && i.naturalWidth && Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > 0.03).map((i) => i.src.split("/").pop());
        const broken = [...document.querySelectorAll(".top a")].filter((e) => { const g = document.createRange(); const first = document.createTreeWalker(e, 4).nextNode(); g.selectNodeContents(first); return new Set([...g.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top))).size > 1 || e.scrollWidth > e.clientWidth + 1; }).map(name);
        const side = [...document.querySelectorAll(".room,.project-card")].filter((e) => e.scrollWidth > e.clientWidth + 1).map(name);
        const palette = getComputedStyle(document.documentElement);
        const theme = document.documentElement.dataset.theme;
        const chrome = document.querySelector('meta[name="theme-color"]').content === palette.getPropertyValue("--canvas").trim();
        const role = document.querySelector(".title-role");
        const cropped = !!role && role.scrollWidth > role.clientWidth + 1;
        return { theme, chrome, cropped, side, warped, broken, sw: document.documentElement.scrollWidth > W, over: over.slice(0, 4), small: small.slice(0, 4), low: low.slice(0, 4) };
      });
      const saved = await p.evaluate(() => localStorage.getItem("theme") || "night");
      for (const theme of [saved, saved === "night" ? "day" : "night"]) {
        if (theme !== saved) await p.locator(".theme-toggle").click();
        const r = await inspect();
        ok(r.theme === theme && r.chrome && !r.cropped && !r.side.length && !r.warped.length && !r.broken.length && !r.sw && !r.over.length && !r.small.length && !r.low.length, `${w} ${path} ${JSON.stringify(r)}`);
      }
    }
  };

  const keyboard = async () => {
    const p = await open(1366, 768, "/", { reducedMotion: "reduce" }); const on = () => p.evaluate(() => document.activeElement.textContent);
    await p.keyboard.press("Tab"); ok(await p.locator(".skip").evaluate((e) => {
      const r = e.getBoundingClientRect();
      return e === document.activeElement && e === document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    }), "건너뛰기 링크가 포커스를 받고 헤더 위에 표시됨");
    for (let i = 0; i < 20 && !/달리모/.test(await on()); i++) await p.keyboard.press("Tab");
    ok(await p.locator("#dallimo .feature-link:focus").count() === 1, "달리모 프로젝트에 키보드로 접근");
    await p.keyboard.press("Enter"); await p.waitForURL("**/work/dallimo");
    await p.getByRole("heading",{level:1,name:"달리모"}).waitFor();

    await has(p.locator(".project-story"),"0.34초","키보드로 바로 읽는 순위 개선 결과");
    await p.keyboard.press("Tab");
    ok(await p.locator(".try-button:focus").count()===1,"프로젝트 제목 다음의 체험 버튼");
    await p.close();
  };

  const scrollHome = async () => {
    const p = await open(1366, 768, "/", { reducedMotion: "reduce" });
    ok(await p.locator(".sculpture img").evaluate(e => e.naturalWidth > 0) && !await p.locator(".play-art").count(),"동작 줄이기에서 정지 이미지 표시");
    await p.mouse.move(640, 320);
    await p.mouse.wheel(0, 330);
    await p.waitForFunction(() => window.scrollY >= 320);
    ok(await p.locator(".title-line,.code-travel,.code-turn,.sculpture img,.collection-title h2,.collection-title sup").evaluateAll(nodes =>
      nodes.every(e=>getComputedStyle(e).transform==="none" && getComputedStyle(e).translate==="none")), "동작 줄이기에서 스크롤 효과 생략");
    ok(await p.evaluate(() => scrollY < 350 && !location.search), "휠 입력을 프로젝트 단위로 가로채지 않음");
    await p.locator("#diary .project-description").click();
    await p.waitForURL("**/work/diary");
    await has(p.locator(".project-story"),"50건당 1회","설명으로 진입해 바로 비교");
    await p.goBack();
    await p.locator("#diary").waitFor();
    ok(await p.evaluate(() => scrollY > 0), "홈 스크롤 복원");
    await p.close();
  };

  const legacyHome = async () => {
    const p = await open(390,844,"/?project=dallimo",{ reducedMotion:"reduce" });
    ok(await p.locator("#dallimo .card-story").evaluate(e => e.getBoundingClientRect().top < innerHeight), "예전 주소에서 프로젝트 표시");
    await p.locator("#dallimo .card-story").click();
    await p.waitForURL("**/work/dallimo");
    await p.close();
  };

  const touchHome = async () => {
    const p = await open(390,844,"/",{ hasTouch:true, isMobile:true, reducedMotion:"reduce" });
    await p.locator(".jump").tap();
    ok(await p.locator("#farmtalk .card-story").isVisible(),"모바일에서 첫 사례 바로 표시");
    await p.locator("#diary .card-name").tap();
    await p.waitForURL("**/work/diary");
    await p.close();
  };

  const wideHome = async () => {
    const p = await open(2560,1266,"/",{ reducedMotion:"reduce" });
    for(const [width,height] of [[2560,1266],[1366,768],[768,1024],[390,844],[375,667],[320,568]]){
      await p.setViewportSize({width,height});
      const jump = await p.locator(".jump").boundingBox();
      const hero = await p.locator(".hero-copy").boundingBox();
        const lockup = await p.evaluate(() => {
          const [name, role, developer] = [...document.querySelectorAll(".title-line>span")].map(e=>e.getBoundingClientRect());
          const art = document.querySelector(".sculpture").getBoundingClientRect();
          return role.top >= name.bottom && developer.top >= role.bottom - 1 &&
            Math.max(role.right, developer.right) <= (innerWidth > 800 ? art.left : innerWidth) &&
            developer.bottom < document.querySelector(".hero-copy").getBoundingClientRect().top;
        });
        ok(lockup, width+"에서 이름과 직무 두 줄, 심벌과 소개 간격 확보");
      ok(jump.y + jump.height <= height && hero.y + hero.height < jump.y, width+"에서 소개와 프로젝트 링크 노출");
      if(width === 2560) await shot(p,"wide-home");
    }
    await p.close();
  };

  const examples = async () => {
    const p = await open(390,844,"/work?group=team&view=list");
    ok(await p.locator('[data-layout="list"] .project-card').count() === 5, "공유한 필터와 보기 복원");
    await p.goto(B + "/work/dallimo", {waitUntil:"networkidle"});
    await click(p, /코스 인증 해보기/);
    await p.getByRole("slider").focus();
    await p.keyboard.press("ArrowLeft");
    await has(p, "인증 실패", "인증 기준 미달");
    await p.keyboard.press("ArrowRight");
    await has(p, "인증 통과", "인증 경곗값");
    await shot(p,"gps");
    await p.keyboard.press("Escape");
    ok(await p.locator(".try-button:focus").count() === 1,"예시에서 원래 버튼으로 복귀");
    await p.keyboard.press("Control+k");
    await p.getByRole("searchbox").fill("맴매");
    await p.keyboard.press("Enter");
    await p.waitForURL("**/work/memme");
    await click(p, /링크 공유 해보기/);
    await click(p, /github.com 공유/); await click(p, /react.dev 공유/); await click(p, /맴매 열어/);
    ok(await p.locator(".buffer b").last().textContent() === "react.dev","마지막 주소만 저장");
    await p.goto(B+"/work/eventory",{waitUntil:"networkidle"});
    await click(p, /태그 입력 해보기/);
    const input = p.getByLabel("새 해시태그");
    for (const value of ["축제","축제","봄","여름","가을","겨울","대구","서울","부산","광주","제주","인천"]) {
      await input.fill(value);
      await input.press("Enter");
    }
    const tags = p.locator(".example button[aria-label$='삭제']");
    ok(await tags.count() === 10 && await p.getByLabel("축제 삭제").count() === 1, "한글 태그 중복과 개수 제한");
    ok(await p.locator(".example .actions button").first().isDisabled(), "10개를 채우면 버튼도 비활성화");
    await click(p, /서울 삭제/);
    await input.fill("서울");
    await p.keyboard.press("Enter");
    await click(p, /서울 삭제/);
    ok(await p.locator(".example").getByRole("button",{name:/서울 삭제/}).count() === 0,"해시태그 삭제");
  };
  const reading = async () => {
    const p = await open(390,844,"/work?group=team&view=grid",{reducedMotion:"reduce"});
    const card = p.locator("#nutrition");
    await card.focus(); await p.keyboard.press("Enter");
    await p.locator(".work-back").click();
    await p.locator("#nutrition:focus").waitFor();
    ok(await card.evaluate(e=>e.getBoundingClientRect().top < innerHeight), "목록 복귀 시 선택 카드 노출");
    await card.click(); await p.locator(".next").waitFor();
    ok((await p.locator(".next").getAttribute("href")) === "/work?group=team&view=grid#nutrition", "팀의 마지막은 필터 목록으로");
    await p.goBack(); await p.locator("#nutrition:focus").waitFor();
    await p.locator("#reload").click();
    await p.locator(".next").click(); await p.waitForURL("**/work/memme");
    await p.locator(".work-back").click(); await p.locator("#memme:focus").waitFor();
    for (const [term,id] of [["401","refresh"],["스크롤 유지","feed"],["스트리밍","speech"],["GPS","course"]]) {
      await p.keyboard.press("Control+k");
      const input = p.getByRole("searchbox");
      await input.fill(term); await input.press("Enter");
      await p.locator("#"+id+":focus").waitFor();
      ok(await p.locator("#"+id).evaluate(e=>e.getBoundingClientRect().top < innerHeight),term+" 검색 후 본문 노출");
    }
    await p.goto(B+"/work?group=company",{waitUntil:"networkidle"});
    await p.locator("#farmtalk").click();
    await p.locator(".chapter-nav a").nth(3).click();
    await p.locator("#speech:focus").waitFor();
    await click(p,"검색");
    await p.getByRole("searchbox").fill("원격제어"); await p.keyboard.press("Enter");
    await p.locator("#motor:focus").waitFor();
    ok(!await p.locator("dialog[open]").count(), "같은 페이지에서 검색 후 닫기");
    ok(await p.locator(".work-back").getAttribute("href")==="/work?group=company#farmtalk", "검색 이전의 분류 유지");
    await p.locator(".chapter-nav a").nth(3).click();
    await p.locator("#speech:focus").waitFor();
    ok(await p.locator(".chapter-nav a").count()===6,"사례 6개 바로가기");
    await p.close();
  };
  const arrival = async (p) => {
    await p.addInitScript(() => {
      window.addEventListener("animationstart",event => {
        if(event.animationName !== "arrival-handoff") return;
        const wire = document.querySelector(".arrival-graphic").getBoundingClientRect();
        const metal = document.querySelector(".code-travel").getBoundingClientRect();
        window.handoffShift = Math.max(...["x","y","width","height"].map(key=>Math.abs(wire[key]-metal[key])));
      },true);
      window.addEventListener("animationend",event => {
        if(event.animationName !== "arrival-stage") return;
        const travel = document.querySelector(".code-travel");
        const rotor = document.querySelector(".code-turn");
        const turn = rotor.getAnimations().find(a=>a.animationName==="code-turn");
        const angle = () => {
          const m = new DOMMatrix(getComputedStyle(rotor).transform);
          return Math.atan2(m.b,m.a);
        };
        const initialAngle = angle();
        const before = travel.getBoundingClientRect();
        requestAnimationFrame(() => {
          const after = travel.getBoundingClientRect();
          window.titleSettled = [...document.querySelectorAll(".title-line>span")].every(node => {
            const style = getComputedStyle(node);
            return style.opacity === "1" && (style.transform === "none" || new DOMMatrix(style.transform).isIdentity);
          });
          window.landingShift = Math.max(...["x","y","width","height"].map(key=>Math.abs(before[key]-after[key])));
          setTimeout(() => {
            window.continuousTurn = !!turn && rotor.getAnimations().includes(turn)
              && initialAngle < 0 && angle() > initialAngle;
          },220);
        });
      },true);
    });
    const visit = async (path) => {
      await p.goto(B+path,{waitUntil:"domcontentloaded"});
      return p.locator(".arrival").isVisible();
    };
    ok(await visit("/"),"첫 방문에서 오프닝 재생");
    await p.locator(".arrival").waitFor({state:"hidden",timeout:5000});
    await p.waitForFunction(()=>window.continuousTurn !== undefined,null,{timeout:2000});
    ok(await p.evaluate(()=>window.handoffShift < 1),"윤곽선과 금속 심벌의 전환 위치 일치");
    ok(await p.evaluate(()=>window.titleSettled),"오프닝 종료 후 제목 등장 효과가 반복되지 않음");
    ok(await p.evaluate(()=>window.landingShift < 1),"오프닝 전환 시 코드 심벌 위치와 크기 유지");
    ok(await p.evaluate(()=>window.continuousTurn),"오프닝이 끝나도 같은 회전이 끊기지 않고 이어짐");
    const reloadIntro = async (scenario) => {
      await p.reload({waitUntil:"domcontentloaded"});
      await p.waitForTimeout(650);
      const sample = await p.evaluate(() => ({
        y:scrollY,visible:document.querySelector(".arrival").getBoundingClientRect().height > 0,
        time:Math.round(performance.now()),shift:window.landingShift
      }));
      ok(sample.visible && sample.y===0,
        scenario+" 새로고침에서 맨 위로 이동하고 오프닝 재생 "+JSON.stringify(sample));
    };
    await reloadIntro("홈");
    await p.keyboard.press("Escape");
    ok(!await p.locator(".arrival").isVisible(),"키 입력으로 즉시 건너뛰기");
    await p.evaluate(()=>scrollTo(0,950));
    await p.waitForFunction(()=>scrollY>900);
    await reloadIntro("홈 아래쪽");
    await p.mouse.wheel(0,260);
    await p.waitForFunction(()=>scrollY>200);
    ok(!await p.locator(".arrival").isVisible(),"휠 입력으로 오프닝을 넘기고 본문 이동");
    ok(await visit("/?intro=1"),"기존 다시 보기 링크");
    await p.keyboard.press("Escape");
    await p.evaluate(()=>scrollTo(0,950));
    await reloadIntro("기존 다시 보기 링크");
    await p.locator(".arrival").waitFor({state:"hidden",timeout:5000});
    ok(await p.evaluate(()=>scrollY===0),"재생이 끝나면 첫 화면 유지");
    ok(!await visit("/?intro=1#projects"),"앵커에서 오프닝 생략");
    ok(!await visit("/?intro=1&project=diary"),"공유한 사례에서 오프닝 생략");
    await p.emulateMedia({reducedMotion:"reduce"});
    ok(!await visit("/?intro=1"),"동작 줄이기에서 오프닝 생략");
  };
  // Measure the transition before the other WebGL pages compete for the same renderer.
  const entryPage = await b.newPage({viewport:{width:390,height:844},reducedMotion:"no-preference"});
  try { await arrival(entryPage); }
  catch (e) { fails.push("arrival 중단: "+e.message.slice(0,400)); }
  finally { await entryPage.close(); }
  const jobs = { reading, legacyHome, scrollHome, touchHome, examples, wide: () => walk(1366, 768, "d"), phone: () => walk(390, 844, "m"), html, desktopGallery: () => gallery(1366, 768), mobileGallery: () => gallery(390, 844), keyboard, wideHome };
  for (const w of [320, 390, 683, 768, 1024, 1366, 1920]) jobs[`layout${w}`] = () => layout(w);
  const list = Object.entries(jobs);
  await Promise.all(Array.from({ length: 7 }, async () => { for (let j; (j = list.shift()); ) try { await j[1](); } catch (e) { fails.push(`${j[0]} 중단: ${e.message.slice(0, 400)}`); } }));
  await b.close();
  console.log(fails.length ? fails.join("\n") : "모든 브라우저 검사 통과");
  process.exit(fails.length ? 1 : 0);
})();

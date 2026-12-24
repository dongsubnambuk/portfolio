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
  const simulation = ".calls-art,.show,.lab,.remote,.ver,input[type=range]";

  const PATHS = ["/", "/work", "/ai", "/profile", ...site.projects.map((p) => `/work/${p.slug}`), ...site.notes.map((n) => `/work/${n.project}/${n.slug}`)];

  // JS 없이도 본문과 제목이 들어 있는가
  const html = async () => {
    const titles = new Set();
    for (const [path, h1, text] of [
      ...site.projects.map((p) => [`/work/${p.slug}`, p.name, p.scope]),
      ...site.notes.flatMap((n) => {
        const copy = n.summary ? Object.values(n.summary) : [n.story[2], n.chapters.at(-1).body.at(-1), ...(n.checked ?? []), ...(n.left ? [n.left] : []), ...(n.ways ?? []).map((w) => w.why)];
        return copy.map((t) => [`/work/${n.project}/${n.slug}`, n.title.split(" ")[0], t]);
      }),
      ["/", greeting, intro], ...site.projects.map((p) => ["/work", p.name, p.scope]), ["/ai", "직접 확인합니다", "수정안의 전제를 직접 확인했습니다"], ["/profile", "이력", site.profile[0][1]],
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

  // 첫 화면에서 프로젝트로 들어가 문제를 펼치고 다른 프로젝트로 건너간다
  const walk = async (w, h, tag) => {
    const p = await open(w, h);
    ok(await p.getByRole("heading", { level: 1, name: /개발자 서동섭입니다/ }).isVisible(), `${tag} 인사말`);
    ok(await p.locator(".hero-copy").textContent() === intro, `${tag} 개발 방식 소개`);
    ok(await p.locator(".hero-copy").evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight), `${tag} 첫 화면에서 소개 전체 확인`);
    ok(await p.locator(".dial a").count() === 8, tag + " 홈 프로젝트");
    await p.locator(".letter-stage[data-active=true] canvas").waitFor();
    await p.waitForTimeout(2450);
    ok(await p.locator(".pin:visible").count() === 3, tag + " 대표 프로젝트 위치");
    await shot(p, tag + "-home");
    await click(p, "3D 글자 끄기");
    await p.locator(".letter-stage[data-active=false]").waitFor();
    ok(await p.locator(".letter-stage canvas").count() === 0, tag + " 3D 해제");
    await click(p, "검색");
    const search = p.getByRole("searchbox");
    await search.fill("유비엔");
    await p.locator(".results li").nth(2).waitFor({state:"detached"});
    ok((await p.locator(".results strong").allTextContents()).join(",") === "팜톡톡,영농일지", tag + " 회사명으로 검색");
    await search.fill("GPS");
    await has(p.locator("dialog[open]"), "실제로 달린 기록", tag);
    await p.keyboard.press("Escape");
    await click(p, "다음 프로젝트");
    await p.getByRole("button", { name: "이전 프로젝트" }).click();
    await p.getByRole("heading",{level:1,name:"우리동네영양사"}).waitFor();
    await p.getByRole("link",{name:"소개로 돌아가기"}).click();
    await p.getByRole("link",{name:"전체 프로젝트",exact:true}).click(); await p.waitForURL("**/work");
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
    const caseTitles = p.locator(".cases h3");
    ok(await caseTitles.count() === 5 && await caseTitles.evaluateAll((a) => a.every((e) => e.innerText.length > 8)), `${tag} 푼 문제가 모두 제목으로 보임`);
    ok(await p.locator(".contribution-grid li").count() === 3 && await p.locator(".gallery,.sheet").count() === 0, `${tag} 회사 프로젝트 기여 범위와 공개 요약`);
    await shot(p, `${tag}-company`);
    await p.getByRole("link", { name: /상태가 잘못 표시되는/ }).click(); await p.waitForURL("**/toggle");
    await p.getByRole("heading", { level: 1, name: /상태가 잘못 표시되는/ }).waitFor();
    await p.getByRole("link", { name: /음성 안내가 끊기던/ }).click(); await p.waitForURL("**/speech");
    await p.goBack(); await p.waitForURL("**/toggle");
    await p.getByRole("link", { name: "AI와 함께 고친 과정 보기" }).click(); await p.waitForURL("**/ai"); await click(p, /수정안의 전제/); await has(p, "수정안이 가정한 동작과 실제 동작 사이에 차이가 있었습니다.", tag); await shot(p, `${tag}-ai`, true);
    ok(await p.getByRole("link", { name: "달리모 순위 보기" }).getAttribute("href") === "/work/dallimo/ranking", `${tag} 관련 사례 링크`);
    await p.getByRole("link", { name: "팜톡톡 개발 사례" }).click(); await p.waitForURL("**/farmtalk/toggle");
    await p.getByRole("link", { name: "팜톡톡 개발 사례" }).click(); await p.waitForURL("**/farmtalk#cases");
    await p.locator(".next").click(); await p.waitForURL("**/diary");
    ok(await p.locator(simulation).count() === 0, `${tag} 영농일지 슬라이더와 전후 전환 없음`);
    await p.getByRole("link", { name: /일지 달력의 조회 흐름/ }).click(); await p.waitForURL("**/diary/calendar");
    await has(p.locator(".why"), /달력에 필요한 정보에 맞춰/, tag);
    await p.getByRole("link", { name: "영농일지 개발 사례" }).click(); await p.waitForURL("**/diary#cases");
    await p.locator(".next").click(); await p.waitForURL("**/work/dallimo");
    await p.getByRole("link", { name: /내 순위 응답 시간을/ }).click(); await p.waitForURL("**/dallimo/ranking");
    await p.locator(".case-reading .bars").waitFor(); await shot(p, `${tag}-case`);
    await p.locator(".top nav").getByRole("link", { name: "프로젝트" }).click(); await p.waitForURL("**/work");
    await p.getByRole("navigation", { name: "프로젝트 구분" }).getByRole("link", { name: /팀/ }).click(); await p.waitForURL("**/work?group=team");
    await p.locator(".top nav").getByRole("link", { name: "이력" }).click(); await p.waitForURL("**/profile"); await has(p, "정보처리기사", tag); await shot(p, `${tag}-profile`, true);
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
      await p.waitForTimeout(150); const r = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const seen = (e) => e.getClientRects().length && !e.closest(".sr,.skip,dialog,.thumb");
        const name = (e) => `${e.tagName}.${e.className?.baseVal ?? e.className} ${e.textContent.slice(0, 16)}`;
        const over = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest("svg,.rail .track,.dial a") && e.getBoundingClientRect().right > W + 1).map(name);
        const small = [...document.querySelectorAll("a,button,select")].filter((e) => seen(e) && e.getBoundingClientRect().height < 43.5 && !e.closest("h1")).map(name);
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
        return { side, warped, broken, sw: document.documentElement.scrollWidth > W, over: over.slice(0, 4), small: small.slice(0, 4), low: low.slice(0, 4) };
      });
      ok(!r.side.length && !r.warped.length && !r.broken.length && !r.sw && !r.over.length && !r.small.length && !r.low.length, `${w} ${path} ${JSON.stringify(r)}`);
    }
  };

  const keyboard = async () => {
    const p = await open(1366, 768, "/", { reducedMotion: "reduce" }); const on = () => p.evaluate(() => document.activeElement.textContent);
    await p.keyboard.press("Tab"); ok(await p.locator(".skip").evaluate((e) => {
      const r = e.getBoundingClientRect();
      return e === document.activeElement && e === document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    }), "건너뛰기 링크가 포커스를 받고 헤더 위에 표시됨");
    for (let i = 0; i < 20 && !/달리모/.test(await on()); i++) await p.keyboard.press("Tab");
    await p.keyboard.press("Enter"); await p.waitForURL("**/?project=dallimo");
    await p.getByRole("heading",{level:1,name:"달리모"}).waitFor();
    await p.keyboard.press("Enter"); await p.waitForURL("**/dallimo");
    for (let i = 0; i < 32 && !/^내 순위 응답 시간을/.test(await on()); i++) await p.keyboard.press("Tab");
    await p.keyboard.press("Enter"); await p.waitForURL("**/dallimo/ranking");
    await p.getByRole("heading", { level: 1, name: /내 순위 응답 시간을/ }).waitFor();
  };

  const scrollHome = async () => {
    const p = await open(1366, 768, "/", { reducedMotion: "reduce" });
    const selected = async (slug) => {
      await p.locator('.home[data-selection="' + slug + '"]').waitFor({timeout:3000});
      ok(new URL(p.url()).searchParams.get("project") === (slug === "home" ? null : slug), "스크롤 주소 " + slug);
    };
    await p.mouse.move(620, 420);
    await p.mouse.wheel(0, 540);
    await selected("farmtalk");
    await p.waitForTimeout(75);
    await p.mouse.wheel(0, 100);
    await selected("diary");
    await p.waitForTimeout(75);
    await p.mouse.wheel(0, 100);
    await selected("dallimo");
    await p.mouse.wheel(0, -120);
    await selected("diary");
    await p.waitForTimeout(75);
    await p.mouse.wheel(0, -120);
    await selected("farmtalk");
    await p.waitForTimeout(220);
    await p.mouse.wheel(0, -480);
    await selected("home");
    await p.locator(".dial a").nth(5).click();
    await selected("haeum");
    await p.getByRole("link", { name:"프로젝트 자세히 보기" }).click();
    await p.waitForURL("**/work/haeum");
    await p.goBack();
    await selected("haeum");
    await p.mouse.wheel(0, 120);
    await selected("eventory");
    await p.keyboard.press("End");
    await selected("nutrition");
    await p.waitForTimeout(600);
    await p.mouse.wheel(0, 120);
    await p.waitForTimeout(200);
    await selected("nutrition");
    await p.close();
  };

  const nameStories = async () => {
    const p = await open(1366, 768, "/");
    await p.locator(".letter-stage[data-active=true]").waitFor();
    await p.waitForTimeout(1300);
    const glyph = p.locator(".type-link").first();
    const xy = await glyph.evaluate(el => {
      const point = new DOMPoint(40, 30).matrixTransform(el.getScreenCTM());
      return [point.x, point.y];
    });
    await p.mouse.click(...xy);
    await p.waitForURL("**/?project=farmtalk");
    await has(p, "버튼을 누른 순간", "이름에서 사례 열기");
    await p.locator(".story-links .explore").click();
    await p.waitForURL("**/work/farmtalk/motor");
    await p.goBack();
    await p.locator(".dial a").nth(5).click();
    await has(p, "어느 날의 잠일까", "하음의 개발 판단");
    await p.setViewportSize({width:390,height:844});
    await p.waitForTimeout(700);
    const visible = await p.locator('.dial a[aria-current]').evaluate(el => {
      const r = el.getBoundingClientRect(), nav = el.parentElement.getBoundingClientRect();
      return r.left >= nav.left - 1 && r.right <= nav.right + 1;
    });
    ok(visible, "창 크기를 바꿔도 선택한 프로젝트가 보임");
    await p.close();
  };

  const touchHome = async () => {
    const p = await open(390, 844, "/", { hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    const session = await p.context().newCDPSession(p);
    async function swipe(x, y, dx, dy) {
      for (let i = 0; i <= 12; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart", touchPoints: [{ x: x + dx * i, y: y + dy * i }],
        });
        await p.waitForTimeout(24);
      }
      await session.send("Input.dispatchTouchEvent", { type:"touchEnd", touchPoints:[] });
      await p.waitForTimeout(550);
    }
    await swipe(230, 585, 0, -21);
    ok(p.url().endsWith("?project=farmtalk"), "모바일에서 위로 밀어 첫 프로젝트 선택");
    await swipe(326, 460, -19, 0);
    ok(p.url().endsWith("?project=diary"), "세로 탐색 후 가로로 넘기기");
    ok(await p.locator(".dial").evaluate(nav => {
      const box = nav.getBoundingClientRect();
      return [...nav.querySelectorAll('[data-group="company"]')].every(link => {
        const r = link.getBoundingClientRect();
        return r.left >= box.left - 1 && r.right <= box.right + 1;
      });
    }), "모바일에서 두 회사 프로젝트 이름을 함께 표시");
    await swipe(230, 320, 0, 21);
    ok(p.url().endsWith("?project=farmtalk"), "가로 탐색 후 아래로 밀어 이전 프로젝트 선택");
    await p.close();
  };

  const wideHome = async () => {
    const p = await open(2560, 1266, "/", { reducedMotion: "reduce" });
    const frame = await p.locator(".home").boundingBox();
    const hero = await p.locator(".identity").boundingBox();
    const feature = await p.locator(".showcase").boundingBox();
    ok(frame.width >= 2560 * 0.85 && hero.width >= 2560 * 0.84 && feature.y + feature.height <= 1266 && feature.y > 900, "대형 화면에서 홈 폭과 대표 작업 위치");
    await shot(p, "wide-home");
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
    await p.getByLabel("새 해시태그").fill("서울");
    await p.keyboard.press("Enter");
    await click(p, /서울 삭제/);
    ok(await p.locator(".example").getByRole("button",{name:/서울 삭제/}).count() === 0,"해시태그 삭제");
  };
  const noWebGL = async () => {
    const p = await b.newPage({viewport:{width:390,height:844}});
    await p.addInitScript(() => {
      const native = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type,...args) {
        return type === "webgl2" ? null : native.call(this, type, ...args);
      };
    });
    await p.goto(B + "/?project=haeum", {waitUntil:"networkidle"});
    await p.locator(".mode:disabled").waitFor();
    await p.getByRole("heading",{level:1,name:"하음"}).waitFor();
    await p.getByRole("link",{name:"프로젝트 자세히 보기"}).click();
    await p.waitForURL("**/work/haeum");
    await p.close();
  };
  const jobs = { nameStories, scrollHome, touchHome, noWebGL, examples, wide: () => walk(1366, 768, "d"), phone: () => walk(390, 844, "m"), html, desktopGallery: () => gallery(1366, 768), mobileGallery: () => gallery(390, 844), keyboard, wideHome };
  for (const w of [320, 390, 683, 768, 1024, 1366, 1920]) jobs[`layout${w}`] = () => layout(w);
  const list = Object.entries(jobs);
  await Promise.all(Array.from({ length: 7 }, async () => { for (let j; (j = list.shift()); ) try { await j[1](); } catch (e) { fails.push(`${j[0]} 중단: ${e.message.slice(0, 400)}`); } }));
  await b.close();
  console.log(fails.length ? fails.join("\n") : "모든 브라우저 검사 통과");
  process.exit(fails.length ? 1 : 0);
})();

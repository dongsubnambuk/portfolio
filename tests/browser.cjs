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
  const shot = (p, n, fullPage = false) => OUT && p.screenshot({ path: `${OUT}/${n}.png`, fullPage });

  // JS 없이도 본문과 제목이 들어 있는가
  const html = async () => {
    const titles = new Set();
    for (const [path, h1, text] of [
      ...site.projects.map((p) => [`/work/${p.slug}`, p.name, p.role]),
      ...site.notes.map((n) => [`/notes/${n.slug}`, n.title.split(" ")[0], n.chapters.at(-1).body.at(-1)]),
      ["/", "원인은 AI와 찾고", "사진 인식을 제안하고 앱에 연결했습니다."], ["/notes", "풀었던 문제", site.notes[10].story[2]], ["/profile", "이력", site.profile[0][1]],
    ]) {
      const r = await fetch(B + path); const raw = await r.text(); const t = raw + raw.replace(/<!-- -->|<\/?(?:mark|span)[^>]*>/g, "");
      ok(r.status === 200 && t.includes(h1) && t.includes(text) && t.includes('lang="ko"'), `${path} 정적 본문`);
      titles.add(t.match(/<title>(.*?)<\/title>/)?.[1]);
    }
    ok(titles.size === site.projects.length + site.notes.length + 3, `고유 제목 ${titles.size}`);
    ok((await fetch(B + "/work/none")).status === 404, "404 상태");
  };

  const demos = async (w, h, tag) => {
    const p = await open(w, h);
    await p.waitForTimeout(400);
    // 첫 화면에는 한 줄 소개만 있고 사진은 없다. AI 사용 방식은 따로 떨어진 영역이다
    ok(await p.locator(".open").evaluate((e) => !e.querySelector("img,a,button") && e.querySelector("h1").getBoundingClientRect().bottom <= innerHeight && [...e.querySelectorAll("h1 span")].every((s) => s.getBoundingClientRect().right <= innerWidth)), `${tag} 한 줄 소개`);
    ok(await p.locator(".handoff").getAttribute("data-seen") === "false", `${tag} AI 영역 대기`); await p.locator(".handoff ol").evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(1500); await p.waitForTimeout(400); ok(await p.locator(".turns li").evaluateAll((a) => a.length === 4 && a.every((e) => getComputedStyle(e).opacity === "1")), `${tag} AI 영역 채움`);
    // 버그 재현: 고치기 전에는 B가 되돌아가고 고친 뒤에는 B만 꺼진다
    const led = () => p.locator(".remote li").evaluateAll((a) => a.map((e) => e.querySelector("[aria-pressed=true]").innerText).join());
    await click(p, "장비 B OFF"); ok(await led() === "ON,OFF,ON,ON", `${tag} 누른 직후`); await p.waitForTimeout(1300); ok(await led() === "ON,ON,ON,ON", `${tag} 고치기 전 되돌아감`);
    await click(p, /^고친 뒤$/); await click(p, "장비 B OFF"); await p.waitForTimeout(1300); ok(await led() === "ON,OFF,ON,ON", `${tag} 고친 뒤 유지`); await shot(p, `${tag}-ai`); await p.evaluate(() => scrollTo(0, 0));
    const q = await open(w, h); const scene = (id) => q.locator(`[data-scene=${id}]`);
    const jump = async (id) => { if (w > 1000 && id !== "projects") { await q.locator(`.rail a[href="#${id}"]`).evaluate((e) => e.click()); await q.waitForTimeout(1300); } else { await q.evaluate((v) => document.getElementById(v).scrollIntoView(), id); await q.waitForTimeout(400); } };
    for (const id of ["dallimo", "farmtalk"]) { await jump(id); ok(await q.evaluate(([v, x]) => document.elementFromPoint(x, innerHeight * 0.4)?.closest(".scene")?.dataset.scene === v, [id, w / 3]), `${tag} ${id} 이동`); }
    if (w > 1000) { await q.locator(".bug").evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 72)); await q.waitForTimeout(200); ok(await q.locator(".bug").evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight), `${tag} AI 영역이 한 화면에 들어옴`); }
    // 한 프로젝트에서 한 일을 바꿔 본다
    await scene("farmtalk").getByRole("button", { name: "모터 상태" }).click(); ok(await scene("farmtalk").locator("h3").innerText().then((x) => /새 센서값으로/.test(x)), `${tag} 한 일 바꾸기`); ok(await scene("farmtalk").locator(".more").getAttribute("href") === "/notes/motor", `${tag} 과정 링크`);
    // 전후 설명이 버튼이고 옆 화면이 실제 시간만큼 기다린다
    const pick = (id, n) => scene(id).getByRole("button", { name: n }).click();
    await jump("dallimo"); const act = scene("dallimo").locator(".live");
    await pick("dallimo", /^고치기 전/); await q.waitForTimeout(1500); ok(await act.getAttribute("data-done") === "false", `${tag} 고치기 전 기다림`); await q.waitForTimeout(3000); ok(await act.getAttribute("data-done") === "true", `${tag} 고치기 전 끝`);
    await pick("dallimo", /^고친 뒤/); await q.waitForTimeout(700); ok(await act.getAttribute("data-done") === "true", `${tag} 고친 뒤 빠름`); await shot(q, `${tag}-ranking`);
    await jump("diary"); await pick("diary", /^고치기 전/); await scene("diary").getByRole("slider").fill("401"); ok(/요청 9번/.test(await scene("diary").locator(".huge").innerText()), `${tag} 요청 횟수`); await pick("diary", /^고친 뒤/); ok(/요청 1번/.test(await scene("diary").locator(".huge").innerText()), `${tag} 요청 한 번`);
    await q.locator(".dock").getByRole("link", { name: "프로젝트" }).click(); await q.waitForTimeout(700); ok(await q.locator("#projects").evaluate((e) => Math.abs(e.getBoundingClientRect().top - 64) < 40), `${tag} 프로젝트 이동`);
    ok(await q.locator(".others a").count() === 4 && await q.locator(".skills dt").count() === 4, `${tag} 나머지 프로젝트와 기술`);
    // 장면: 화면에 들어오면 문제부터 재생하고 해결에서 멈춘다
    await shot(p, `${tag}-home`); await p.goto(B + "/work/farmtalk", { waitUntil: "networkidle" }); const alerts = p.locator("[data-case=alerts]"); ok(await alerts.getAttribute("data-step") === "0", `${tag} 장면 대기`);
    await alerts.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(3300); ok(await alerts.getAttribute("data-step") === "1", `${tag} 장면 원인`);
    await p.waitForTimeout(2600); ok(await alerts.getAttribute("data-step") === "2" && await alerts.getAttribute("data-playing") === "false", `${tag} 장면 해결`);
    await alerts.getByRole("button", { name: /^문제/ }).click(); ok(await alerts.getAttribute("data-step") === "0", `${tag} 장면 직접 선택`);
    await p.evaluate(async () => { for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => {}); } }); await p.waitForTimeout(1200); await p.goto(B + "/", { waitUntil: "networkidle" }); for (let y = 0, H = await p.evaluate(() => document.body.scrollHeight); y < H; y += h * 0.6) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
    await p.locator(".others a").first().click(); await p.locator(".side").waitFor(); await p.waitForTimeout(150); await p.getByRole("navigation", { name: "프로젝트" }).getByRole("link", { name: "달리모" }).click(); await p.locator(".side").waitFor(); await p.waitForTimeout(150);
    const go = async (n) => { await p.getByRole("navigation", { name: "프로젝트" }).getByRole("link", { name: n }).click(); await p.locator(".side").waitFor(); await p.waitForTimeout(150); };
    await shot(p, `${tag}-dallimo`, true);
    await click(p, "9분 08초 추가"); await has(p, "9:08 완주. 최고 기록이 바뀌었습니다. 현재 2위입니다.", tag);
    await click(p, "10분 40초 추가"); await has(p, "10:40 완주. 최고 기록은 그대로입니다. 현재 2위입니다.", tag);
    await go("맴매");
    await click(p, "일반 글자 공유"); await has(p, "비어 있음", tag); await click(p, "링크 공유"); await has(p, "링크 1개", tag); await click(p, "맴매 열기"); await shot(p, `${tag}-memme`, true); await click(p, "보드에 저장"); await has(p, "링크를 새 보드에 저장했습니다.", tag);
    await go("하음");
    await p.getByRole("button", { name: "오른쪽 어깨 앞" }).click(); await p.getByRole("button", { name: "4단계" }).click(); await p.getByRole("button", { name: "가슴" }).click(); await has(p, "오른쪽 어깨 앞 4단계, 가슴 2단계", tag);
    await shot(p, `${tag}-haeum`, true); await click(p, "뒷면"); await p.getByRole("button", { name: "허리" }).click(); await has(p, "허리 2단계", tag);
    await go("이벤토리");
    const tag1 = p.locator("#tag-input"); await tag1.fill("축제"); await tag1.press("Enter"); await tag1.fill("축제"); await tag1.press("Enter"); await has(p, "이미 등록한 태그입니다.", tag);
    await tag1.dispatchEvent("compositionstart"); await tag1.fill("음악"); await tag1.press("Enter"); ok(await p.locator(".tags button").count() === 1, "조합 중 Enter 무시"); await tag1.dispatchEvent("compositionend"); await tag1.press("Enter"); ok(await p.locator(".tags button").count() === 2, "조합 뒤 Enter 등록"); await shot(p, `${tag}-eventory`, true);
    await go("팜톡톡");
    ok(await p.waitForFunction(() => document.activeElement?.tagName === "H1" && document.activeElement.textContent === "팜톡톡", null, { timeout: 2500 }).then(() => true, () => false), `${tag} 전환 후 제목 포커스`);
    const sw = (n) => p.getByRole("switch", { name: n });
    await sw("휴대폰").click(); ok(await sw("태블릿").getAttribute("aria-checked") === "false", "계정별");
    await sw("휴대폰").click(); await click(p, "기기별 설정"); await sw("휴대폰").click();
    ok(await sw("태블릿").getAttribute("aria-checked") === "true" && await sw("휴대폰").getAttribute("aria-checked") === "false", "기기별");
    await shot(p, `${tag}-farmtalk`, true);
    await go("AI 영농일지");
    for (const [c, n] of [[50, 1], [51, 2], [251, 6], [501, 11]]) { await p.getByRole("button", { name: `${c}건`, exact: true }).click(); await has(p, `요청이 ${n}회 필요합니다.`, tag); ok(await p.locator(".reqs li").count() === n, `${c}건 막대`); }
    const pressed = await p.waitForFunction(() => { const c = getComputedStyle(document.querySelector(".segmented [aria-pressed=true]")); return c.color === "rgb(18, 21, 31)" && c.backgroundColor === "rgb(255, 255, 255)"; }, null, { timeout: 2500 }).then(() => true, () => false);
    ok(pressed, `${tag} 선택된 버튼 색`);
    await shot(p, `${tag}-diary`, true);
    await go("새로고침");
    await click(p, "수거 목록에 담기"); await has(p, "플라스틱 1개를 담았습니다.", tag);
    await p.selectOption("#reload-item", "유리"); await click(p, "수거 목록에 담기"); await has(p, "유리 1개를 담았습니다.", tag);
    await shot(p, `${tag}-reload`, true);
    await go("우리동네영양사");
    const badge = () => p.locator(".badge").innerText();
    await click(p, /식사 안내/); await has(p, "오늘의 식단 목록", tag); await click(p, /식사 안내/); ok(await badge() === "1", "중복 차감");
    await p.locator(".dishes button").nth(1).click(); await has(p, "주먹밥 리뷰 작성", tag);
    await click(p, /리뷰 요청/); await has(p, "참치김밥 리뷰 작성", tag); ok(await badge() === "0", "안 읽은 개수");
    await p.getByRole("radio", { name: "4점" }).check(); await p.fill("#review-text", "맛있어요"); await click(p, "작성해 보기"); await has(p, "작성을 마쳤습니다.", tag);
    await shot(p, `${tag}-nutrition`, true);
    await click(p, "처음으로"); await has(p, "알림을 열면", tag); ok(await p.locator(".reset").count() === 0 && await p.evaluate(() => document.activeElement?.id === "demo-title"), `${tag} 되돌린 뒤 버튼 숨김`);
    await go("달리모"); await has(p, "현재 2위입니다.", `${tag} 다른 예시 유지`);
    await p.goBack(); await p.waitForURL("**/nutrition"); await p.reload(); ok(await p.locator("h1").innerText() === "우리동네영양사", "뒤로 가기와 새로고침");
    // 확대 화면
    await p.goto(B + "/work/dallimo", { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "러닝 기록 크게 보기" }).click(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight");
    ok((await p.locator("dialog figcaption").innerText()) === "코스별 순위", "갤러리 넘기기"); ok(await p.locator("dialog .sample").isVisible() && await p.locator(".gallery header .sample").isVisible(), "예시 데이터 표시"); await p.waitForTimeout(250); await shot(p, `${tag}-gallery`);
    await p.keyboard.press("Escape"); ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-label")) === "러닝 기록 크게 보기", "갤러리 포커스 복귀");
  };

  const pages = async (w, h, tag) => {
    const p = await open(w, h, "/notes");
    await shot(p, `${tag}-notes`);
    for (const n of site.notes) {
      await p.goto(B + "/notes"); await p.locator(`main a[href="/notes/${n.slug}"]`).click(); await p.waitForURL(`**/notes/${n.slug}`);
      if (n.slug === "ranking") await shot(p, `${tag}-note`, true);
      await p.getByRole("link", { name: /프로젝트 보기$/ }).click(); await p.waitForURL(`**/work/${n.project}`);
      await p.getByRole("heading", { level: 1, name: site.projects.find((x) => x.slug === n.project).name, exact: true }).waitFor({ timeout: 2500 });
    }
    await p.goto(B + "/profile"); await shot(p, `${tag}-profile`, true);
    await p.goto(B + "/work/none", { waitUntil: "networkidle" }); await has(p, "없는 페이지입니다.", "404 화면");
  };

  // 가로 넘침, 작은 클릭 영역, 명도 대비. 683px은 1366px 화면의 200% 확대와 같다.
  const layout = async (w) => {
    const p = await open(w, 800, "/", { reducedMotion: "reduce" });
    for (const path of ["/", ...site.projects.map((x) => `/work/${x.slug}`), "/notes", "/notes/ranking", "/notes/release", "/profile"]) {
      await p.goto(B + path, { waitUntil: "networkidle" });
      await p.evaluate(async () => { for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => {}); } });
      await p.waitForTimeout(500); const r = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const seen = (e) => e.getClientRects().length && !e.closest(".sr,.skip,dialog,.thumb");
        const name = (e) => `${e.tagName}.${e.className?.baseVal ?? e.className} ${e.textContent.slice(0, 16)}`;
        // 뒤에 겹친 화면은 일부러 영역 끝에서 잘린다. 페이지가 옆으로 밀리는지는 sw가 본다
        const over = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest('svg,.shot[aria-hidden="true"]') && e.getBoundingClientRect().right > W + 1).map(name);
        const small = [...document.querySelectorAll("a,button,select")].filter((e) => seen(e) && e.getBoundingClientRect().height < 43.5).map(name);
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const low = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest("svg") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((e) => {
          const layers = []; // 반투명 배경은 뒤 색과 섞어서 잰다.
          for (let q = e; q; q = q.parentElement) { const v = getComputedStyle(q).backgroundColor.match(/[\d.]+/g).map(Number); layers.push(v); if ((v[3] ?? 1) === 1) break; }
          const bg = `rgb(${layers.reverse().reduce((base, v) => base.map((b, i) => b + (v[i] - b) * (v[3] ?? 1)), [255, 255, 255]).join(",")})`;
          const [a, z] = [lum(getComputedStyle(e).color), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (z + 0.05) < 4.5;
        }).map(name);
        const warped = [...document.images].filter((i) => seen(i) && i.naturalWidth && Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > 0.03).map((i) => i.src.split("/").pop());
        const broken = [...document.querySelectorAll(".settings .line span,.segmented button,.actions button,.dock a")].filter((e) => { const g = document.createRange(); const first = document.createTreeWalker(e, 4).nextNode(); g.selectNodeContents(first); return new Set([...g.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top))).size > 1 || e.scrollWidth > e.clientWidth + 1 && e.tagName !== "SPAN"; }).map(name);
        return { warped, broken, sw: document.documentElement.scrollWidth > W, over: over.slice(0, 4), small: small.slice(0, 4), low: low.slice(0, 4) };
      });
      ok(!r.warped.length && !r.broken.length && !r.sw && !r.over.length && !r.small.length && !r.low.length, `${w} ${path} ${JSON.stringify(r)}`);
    }
    // 상세 영역은 앞 영역을 덮으며 이어진다. 덮이는 자리에 글이나 버튼, 화면이 있으면 안 된다
    for (const u of [...site.projects.map((x) => `/work/${x.slug}`), "/notes", "/notes/ranking", "/notes/alerts", "/notes/calendar", "/profile"]) {
      await p.goto(B + u, { waitUntil: "networkidle" });
      const hid = await p.evaluate(() => [...document.querySelectorAll(".areas>*")].flatMap((z, i, all) => { const n = all[i + 1]; if (!n) return []; const t = n.getBoundingClientRect().top; return [...z.querySelectorAll("h1,h2,h3,p,a,button,dd,figcaption,.phone,li,.race,.race>*")].filter((e) => e.getClientRects().length && !e.closest("dialog,.act") && !e.matches(".race .phone") && e.getBoundingClientRect().bottom > t + 1).map((e) => `${z.className}: ${e.tagName} ${e.textContent.slice(0, 14)}`); }).slice(0, 4));
      const flush = await p.evaluate(() => [...document.querySelectorAll(".areas :is(h1,h2,h3)")].filter((e) => e.getClientRects().length && !e.closest(".sr") && e.getBoundingClientRect().left < 5).map((e) => e.textContent.slice(0, 14)));
      ok(!hid.length && !flush.length, `${w} ${u} 가려짐 ${hid} 여백 없음 ${flush}`);
    }
    if (w === 320 || w === 768) await (await p.goto(B + "/work/nutrition"), shot(p, `w${w}-nutrition`, true));
  };

  // 겹쳐 올라오는 장면은 창보다 길면 아래가 가려진다. 글과 버튼이 모두 한 화면에 들어오는지 본다.
  const fit = async () => {
    for (const [w, h] of [[1024, 740], [1100, 760], [1280, 800], [1366, 768], [1920, 1000]]) {
      const p = await open(w, h, "/", { reducedMotion: "reduce" });
      for (const [id, tab] of [["farmtalk", 0], ["farmtalk", 1], ["diary"], ["dallimo"], ["reload"]]) for (const m of [0, 1]) {
        await p.evaluate((v) => document.getElementById(v).scrollIntoView(), id); if (tab !== undefined) await p.locator(`[data-scene=${id}] .tabs button`).nth(tab).click(); await p.locator(`[data-scene=${id}] .sides button`).nth(m).click(); await p.waitForTimeout(60);
        const out = await p.locator(`[data-scene=${id}]`).evaluate((s) => { const top = s.getBoundingClientRect().top, H = innerHeight - 64; return [...s.querySelectorAll("h2,h3,.head dl,.tabs,.sides,.note,.more,figcaption,.huge,.store ul,.dots,label")].filter((e) => { const r = e.getBoundingClientRect(); return r.top < top || r.bottom > top + H + 1 || r.right > innerWidth; }).map((e) => e.className || e.tagName); });
        ok(!out.length, `${w}x${h} ${id} 잘림 ${out}`);
        const hit = await p.locator(`[data-scene=${id}] figcaption`).evaluate((c) => { const a = c.getBoundingClientRect(); return [...c.closest(".scene").querySelectorAll(".dots,.store ul,.photo img,label")].some((e) => { const b = e.getBoundingClientRect(); return a.top < b.bottom - 1 && b.top < a.bottom - 1 && a.left < b.right && b.left < a.right; }); }); ok(!hit, `${w}x${h} ${id} 설명 겹침`);
      }
    }
  };

  const keyboard = async () => {
    const p = await open(1366, 768, "/work/dallimo", { reducedMotion: "reduce" });
    await p.keyboard.press("Tab"); ok(await p.evaluate(() => document.activeElement.className) === "skip", "건너뛰기 링크");
    for (let i = 0; i < 60 && !(await p.evaluate(() => document.activeElement.textContent === "9분 08초 추가")); i++) await p.keyboard.press("Tab");
    await p.keyboard.press("Enter"); await has(p, "현재 2위입니다.", "키보드");
    ok(await p.evaluate(() => document.activeElement.textContent) === "9분 08초 추가", "조작 후 포커스 유지");
    ok(await p.evaluate(() => getComputedStyle(document.querySelector(".board div")).transitionDuration) === "0s", "동작 줄이기");
    // 옆으로 넘기는 장면: 키보드로 다음 장에 들어가면 그 장이 나온다
    const q = await open(1366, 768, "/#dallimo"); await q.waitForTimeout(600);
    const front = () => q.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".scene")?.id);
    ok(await front() === "dallimo", "주소로 장면 열기");
    await q.locator("#dallimo .tell .more").focus(); await q.keyboard.press("Tab"); await q.waitForTimeout(400); ok(await front() === "reload" && await q.evaluate(() => document.activeElement.closest(".scene")?.id) === "reload", "키보드로 다음 장면");
    await q.keyboard.press("Shift+Tab"); await q.waitForTimeout(400); ok(await front() === "dallimo", "키보드로 이전 장면");
    // 휠만 굴려도 네 장이 순서대로 지나가고 이름 표시가 따라온다
    await q.evaluate(() => { document.getElementById("projects").scrollIntoView(); }); await q.mouse.move(600, 400); const seen = [];
    for (let i = 0; i < 45; i++) { const id = await front(); if (id && seen.at(-1) !== id) seen.push(id); await q.mouse.wheel(0, 90); await q.waitForTimeout(70); }
    ok(seen.join() === "farmtalk,diary,dallimo,reload", `휠로 넘기기 ${seen}`); ok(await q.locator(".rest").evaluate((e) => e.getBoundingClientRect().top < innerHeight), "마지막 장 다음으로 이어짐");
    ok(await q.locator(".rail").evaluate((e) => getComputedStyle(e).visibility) === "hidden", "구간 밖에서 이름 숨김");
  };

  const jobs = { html, desktop: () => demos(1366, 768, "d"), mobile: () => demos(390, 844, "m"), dpages: () => pages(1366, 768, "d"), mpages: () => pages(390, 844, "m"), keyboard, fit };
  for (const w of [320, 390, 683, 768, 1024, 1366, 1920]) jobs[`layout${w}`] = () => layout(w);
  const list = Object.entries(jobs);
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = list.shift()); ) try { await j[1](); } catch (e) { fails.push(`${j[0]} 중단: ${e.message.slice(0, 400)}`); } }));
  await b.close();
  console.log(fails.length ? fails.join("\n") : "모든 브라우저 검사 통과");
  process.exit(fails.length ? 1 : 0);
})();

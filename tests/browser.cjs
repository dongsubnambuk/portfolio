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

  const VIEWS = { farmtalk: "screens", diary: "", dallimo: "try screens", reload: "try screens", memme: "screens", haeum: "try screens", eventory: "screens", nutrition: "screens" };
  const PATHS = ["/", "/ai", "/profile", ...site.notes.map((n) => `/work/${n.project}/${n.slug}`), ...Object.entries(VIEWS).flatMap(([k, v]) => v.split(" ").filter(Boolean).map((x) => `/work/${k}/${x}`))];

  // JS 없이도 본문과 제목이 들어 있는가
  const html = async () => {
    const titles = new Set();
    for (const [path, h1, text] of [
      ...site.projects.map((p) => [`/work/${p.slug}`, p.name, p.description]),
      ...site.notes.flatMap((n) => [n.story[2], n.chapters.at(-1).body.at(-1), ...(n.checked ?? []), ...(n.left ? [n.left] : []), ...(n.ways ?? []).map((w) => w.why)].map((t) => [`/work/${n.project}/${n.slug}`, n.title.split(" ")[0], t])),
      ["/", "원인은 AI와 찾고", "앱 출시까지"], ["/ai", "직접 확인합니다", "DB에서 장비 번호를 직접 조회했습니다"], ["/ai", "직접 확인합니다", "있는 코드부터 쓰게 합니다"], ["/profile", "이력", site.profile[0][1]],
    ]) {
      const r = await fetch(B + path); const raw = await r.text(); const t = raw + raw.replace(/<!-- -->|<\/?(?:mark|span)[^>]*>/g, "");
      ok(r.status === 200 && t.includes(h1) && t.includes(text) && t.includes('lang="ko"'), `${path} 정적 본문 ${text.slice(0, 20)}`);
    }
    for (const u of PATHS) titles.add((await (await fetch(B + u)).text()).match(/<title>(.*?)<\/title>/)?.[1]);
    ok(titles.size === PATHS.length, `고유 제목 ${titles.size}/${PATHS.length}`);
    ok((await fetch(B + "/work/none")).status === 404, "404 상태");
  };

  // 첫 화면에서 프로젝트를 골라 문제를 바꿔 보고 다른 프로젝트로 건너간다
  const walk = async (w, h, tag) => {
    const p = await open(w, h); const wide = w > 1000;
    ok(await p.locator(".intro").evaluate((e) => !e.querySelector("img") && e.querySelector("h1").getBoundingClientRect().bottom <= innerHeight), `${tag} 한 줄 소개`);
    const rail = (n) => p.getByRole("navigation", { name: "프로젝트", exact: true }).getByRole("link", { name: n });
    if (wide) { await rail("달리모").hover(); await has(p, "기획부터 앱과 서버, 출시까지 혼자 했습니다", tag); await p.mouse.move(w - 100, 100); await p.waitForTimeout(100); ok(await p.locator(".peek").count() === 0, `${tag} 미리 보기 닫힘`); }
    await shot(p, `${tag}-home`);
    await rail("팜톡톡").click(); await p.waitForURL("**/work/farmtalk");
    ok(await p.waitForFunction(() => document.activeElement?.tagName === "H1" && document.activeElement.textContent === "팜톡톡", null, { timeout: 2500 }).then(() => true, () => false), `${tag} 제목 포커스`);
    // 들어오면 문제부터 보여 주고 해결에서 멈춘다
    const show = p.locator(".show"); const step = (n) => p.locator(".steps button").nth(n).click();
    ok(await show.getAttribute("data-fixed") === "false", `${tag} 문제부터 시작`); await p.waitForTimeout(3600); ok(await show.getAttribute("data-fixed") === "true", `${tag} 해결에서 멈춤`);
    await step(0); ok(await p.locator('.parts [data-on="false"]').count() === 2, `${tag} 문제를 누르면 고치기 전`); await step(2); ok(await p.locator('.parts [data-on="false"]').count() === 0, `${tag} 해결을 누르면 고친 뒤`);
    ok(await p.locator(".show").evaluate((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), `${tag} 누를 때 화면이 보임`);
    // 문제를 바꿔도 누른 링크에 포커스가 남는다
    const pick = async (n) => { await p.locator(".picker").getByRole("link", { name: n, exact: true }).click(); await p.waitForTimeout(120); };
    await pick("ON·OFF 버튼"); ok(await p.evaluate(() => document.activeElement?.textContent) === "ON·OFF 버튼", `${tag} 포커스 유지`);
    if (wide) { await p.waitForTimeout(300); ok(await p.locator(".picker [aria-current]").evaluate((e) => getComputedStyle(e).color !== getComputedStyle(e).backgroundColor), `${tag} 고른 버튼에 마우스를 올려도 글자가 보임`); }
    const led = () => p.locator(".remote li").evaluateAll((a) => a.map((e) => e.querySelector("[aria-pressed=true]").innerText).join());
    await click(p, "장비 B OFF"); ok(await led() === "ON,OFF,ON,ON", `${tag} 누른 직후`); await p.waitForTimeout(1300); ok(await led() === "ON,ON,ON,ON", `${tag} 고치기 전 되돌아감`);
    await click(p, /^고친 뒤$/); await click(p, "장비 B OFF"); await p.waitForTimeout(1300); ok(await led() === "ON,OFF,ON,ON", `${tag} 고친 뒤 유지`);
    await pick("챗봇 음성"); await step(0); await p.getByRole("slider").fill("700"); await has(p, "음성 요청 10번", tag); await step(2); await has(p, "음성 요청 1번", tag);
    // 긴 설명은 창으로 열리고 Esc로 닫힌다
    await click(p, "고친 과정 자세히"); ok(await p.locator(".sheet[open] .paper").isVisible(), `${tag} 자세히 열기`); await p.waitForTimeout(450); await shot(p, `${tag}-sheet`); await p.keyboard.press("Escape"); ok(await p.locator(".sheet[open]").count() === 0 && await p.evaluate(() => document.activeElement?.textContent) === "고친 과정 자세히", `${tag} 자세히 닫기`);
    await p.goBack(); await p.waitForURL("**/toggle"); ok(await p.locator(".remote").waitFor({ timeout: 2500 }).then(() => true, () => false), `${tag} 뒤로 가기`);
    await rail("달리모").click(); await p.waitForURL("**/work/dallimo"); await step(0); await p.waitForTimeout(1500); ok(await p.locator(".vis").getAttribute("data-done") === "false", `${tag} 4.18초 기다림`); await p.waitForTimeout(3000); ok(await p.locator(".vis").getAttribute("data-done") === "true", `${tag} 4.18초 끝`);
    await pick("완주 확인"); await step(1); ok(/달리는 동안/.test(await p.locator('.stage figcaption').innerText()), `${tag} 원인 화면`);
    await rail("AI 영농일지").click(); await p.waitForURL("**/diary"); await step(0); await p.getByRole("slider").fill("401"); await has(p, "요청 9번", tag); await step(2); await has(p, "요청 1번", tag);
    await p.getByRole("link", { name: "AI와 일하는 방식" }).click(); await p.waitForURL("**/ai"); await click(p, /DB에서 장비 번호/); await has(p, "네 장비의 번호가 모두 달랐습니다.", tag);
    await click(p, "AI에게 맡길 때 지키는 것"); await has(p, "빨라졌다는 말은 재서 확인합니다", tag); await shot(p, `${tag}-ai`); await p.getByRole("link", { name: "달리모 순위 보기" }).click(); await p.waitForURL("**/dallimo/ranking");
    await p.getByRole("link", { name: "이력", exact: true }).click(); await p.waitForURL("**/profile"); await has(p, "정보처리기사", tag); await shot(p, `${tag}-profile`, !wide);
    await p.goto(B + "/work/none", { waitUntil: "networkidle" }); await has(p, "없는 페이지입니다.", "404 화면");
  };

  // 앱의 규칙을 옮겨 온 예시들
  const demos = async (w, h, tag) => {
    const p = await open(w, h, "/work/dallimo/try", { reducedMotion: "reduce" }); const go = (u) => p.goto(B + `/work/${u}`, { waitUntil: "networkidle" });
    ok(await p.locator(".reset").count() === 0, `${tag} 처음에는 되돌리기 없음`);
    await click(p, "9분 08초 추가"); await has(p, "9:08 완주. 최고 기록이 바뀌었습니다. 현재 2위입니다.", tag);
    await click(p, "10분 40초 추가"); await has(p, "10:40 완주. 최고 기록은 그대로입니다. 현재 2위입니다.", tag);
    await click(p, "처음으로"); await has(p, "지금 최고 기록은 10분 13초입니다.", tag); ok(await p.evaluate(() => document.activeElement?.className) === "ask", `${tag} 되돌린 뒤 포커스`);
    await go("memme/share"); await click(p, "일반 글자 공유"); await has(p, "비어 있음", tag); await click(p, "링크 공유"); await has(p, "링크 1개", tag); await click(p, "맴매 열기"); await click(p, "보드에 저장"); await has(p, "링크를 새 보드에 저장했습니다.", tag);
    await go("haeum/try"); await p.getByRole("button", { name: "오른쪽 어깨 앞" }).click(); await p.getByRole("button", { name: "4단계" }).click(); await p.getByRole("button", { name: "가슴" }).click(); await has(p, "오른쪽 어깨 앞 4단계, 가슴 2단계", tag); await shot(p, `${tag}-haeum`, true); await click(p, "뒷면"); await p.getByRole("button", { name: "허리" }).click(); await has(p, "허리 2단계", tag);
    await go("eventory/hashtag"); const t = p.locator("#tag-input"); for (const x of ["축제", "축제"]) { await t.fill(x); await t.press("Enter"); } await has(p, "이미 등록한 태그입니다.", tag);
    await t.dispatchEvent("compositionstart"); await t.fill("음악"); await t.press("Enter"); ok(await p.locator(".tags button").count() === 1, "조합 중 Enter 무시"); await t.dispatchEvent("compositionend"); await t.press("Enter"); ok(await p.locator(".tags button").count() === 2, "조합 뒤 Enter 등록");
    await go("farmtalk/alerts"); const sw = (n) => p.getByRole("switch", { name: n });
    await sw("휴대폰").click(); ok(await sw("태블릿").getAttribute("aria-checked") === "false", "계정별"); await sw("휴대폰").click(); await click(p, "기기별 설정"); await sw("휴대폰").click(); ok(await sw("태블릿").getAttribute("aria-checked") === "true" && await sw("휴대폰").getAttribute("aria-checked") === "false", "기기별"); await shot(p, `${tag}-alerts`, true);
    await go("reload/try"); await click(p, "수거 목록에 담기"); await has(p, "플라스틱 1개를 담았습니다.", tag); await p.selectOption("#reload-item", "유리"); await click(p, "수거 목록에 담기"); await has(p, "유리 1개를 담았습니다.", tag); await shot(p, `${tag}-reload`, true);
    await go("nutrition/review"); const badge = () => p.locator(".badge").innerText(); await click(p, /식사 안내/); await has(p, "오늘의 식단 목록", tag); await click(p, /식사 안내/); ok(await badge() === "1", "중복 차감");
    await p.locator(".dishes button").nth(1).click(); await has(p, "주먹밥 리뷰 작성", tag); await click(p, /리뷰 요청/); await has(p, "참치김밥 리뷰 작성", tag); ok(await badge() === "0", "안 읽은 개수");
    await p.getByRole("radio", { name: "4점" }).check(); await p.fill("#review-text", "맛있어요"); await click(p, "작성해 보기"); await has(p, "작성을 마쳤습니다.", tag); await shot(p, `${tag}-review`, true);
    await go("dallimo/screens"); await click(p, "러닝 기록 크게 보기"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); ok(await p.locator("dialog[open] figcaption").innerText() === "코스별 순위", "갤러리 넘기기"); ok(await p.locator("dialog[open] .sample").isVisible() && await p.locator(".gallery header .sample").isVisible(), "예시 데이터 표시"); await p.keyboard.press("Escape"); ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-label")) === "러닝 기록 크게 보기", "갤러리 포커스 복귀");
  };

  // 가로 넘침, 작은 클릭 영역, 명도 대비. 683px은 1366px 화면의 200% 확대와 같다.
  const layout = async (w) => {
    const p = await open(w, 800, "/", { reducedMotion: "reduce" });
    for (const path of PATHS) {
      await p.goto(B + path, { waitUntil: "networkidle" });
      await p.evaluate(async () => { for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => {}); } });
      await p.waitForTimeout(150); const r = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const seen = (e) => e.getClientRects().length && !e.closest(".sr,.skip,dialog,.thumb");
        const name = (e) => `${e.tagName}.${e.className?.baseVal ?? e.className} ${e.textContent.slice(0, 16)}`;
        // 뒤에 겹친 화면은 일부러 영역 끝에서 잘린다. 페이지가 옆으로 밀리는지는 sw가 본다
        const over = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest('svg,.shot[aria-hidden="true"]') && e.getBoundingClientRect().right > W + 1).map(name);
        const small = [...document.querySelectorAll("a,button,select")].filter((e) => seen(e) && e.getBoundingClientRect().height < 43.5 && !e.closest("h1")).map(name);
        const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const low = [...document.querySelectorAll("body *")].filter((e) => seen(e) && !e.closest("svg") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((e) => {
          const layers = []; // 반투명 배경은 뒤 색과 섞어서 잰다.
          for (let q = e; q; q = q.parentElement) { const v = getComputedStyle(q).backgroundColor.match(/[\d.]+/g).map(Number); layers.push(v); if ((v[3] ?? 1) === 1) break; }
          const bg = `rgb(${layers.reverse().reduce((base, v) => base.map((b, i) => b + (v[i] - b) * (v[3] ?? 1)), [255, 255, 255]).join(",")})`;
          const [a, z] = [lum(getComputedStyle(e).color), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (z + 0.05) < 4.5;
        }).map(name);
        const warped = [...document.images].filter((i) => seen(i) && i.naturalWidth && Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > 0.03).map((i) => i.src.split("/").pop());
        // 스위치가 옆 글자를 덮지 않는다
        const cover = [...document.querySelectorAll(".settings .line")].filter((e) => { const g = document.createRange(); g.selectNodeContents(e.querySelector("span")); return g.getBoundingClientRect().right > e.querySelector("i").getBoundingClientRect().left; }).map(name);
        const broken = [...document.querySelectorAll(".settings .line span,.segmented button,.actions button,.bar a,.picker a")].filter((e) => { const g = document.createRange(); const first = document.createTreeWalker(e, 4).nextNode(); g.selectNodeContents(first); return new Set([...g.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top))).size > 1 || e.scrollWidth > e.clientWidth + 1 && e.tagName !== "SPAN"; }).map(name);
        // PC에서는 화면 전체가 한 장에 들어가고 넘치면 오른쪽 안에서만 스크롤된다
        const tall = W > 1000 && document.documentElement.scrollHeight > innerHeight + 1;
        // 안쪽 영역에서도 옆으로 밀리지 않는다
        const side = [...document.querySelectorAll(".pane,.body-area,.rail")].filter((e) => e.scrollWidth > e.clientWidth + 1).map(name);
        return { cover, tall, side, warped, broken, sw: document.documentElement.scrollWidth > W, over: over.slice(0, 4), small: small.slice(0, 4), low: low.slice(0, 4) };
      });
      ok(!r.cover.length && !r.tall && !r.side.length && !r.warped.length && !r.broken.length && !r.sw && !r.over.length && !r.small.length && !r.low.length, `${w} ${path} ${JSON.stringify(r)}`);
    }
  };

  // PC에서 글과 옆 화면이 스크롤 없이 들어오는지. 앱 화면 모음과 직접 써 보기는 안에서 스크롤해도 된다
  const fit = async () => {
    for (const [w, h] of [[1280, 720], [1366, 768], [1440, 790], [1920, 1000]]) {
      const p = await open(w, h, "/", { reducedMotion: "reduce" });
      for (const u of PATHS.filter((x) => !/screens|try|profile/.test(x))) { await p.goto(B + u, { waitUntil: "networkidle" }); const o = await p.evaluate(() => { const e = document.querySelector(".body-area") ?? document.querySelector(".pane"); return e.scrollHeight - e.clientHeight; }); ok(o <= 1, `${w}x${h} ${u} ${o}px 넘침`); }
      await p.context().close();
    }
  };

  const keyboard = async () => {
    const p = await open(1366, 768, "/", { reducedMotion: "reduce" });
    await p.keyboard.press("Tab"); ok(await p.evaluate(() => document.activeElement.className) === "skip", "건너뛰기 링크");
    for (let i = 0; i < 20 && !/팜톡톡/.test(await p.evaluate(() => document.activeElement.textContent)); i++) await p.keyboard.press("Tab");
    ok(await p.locator(".peek").count() === 1, "키보드 미리 보기"); await p.keyboard.press("Enter"); await p.waitForURL("**/farmtalk");
    ok(await show0(p) === "true", "동작 줄이기면 해결부터"); for (let i = 0; i < 20 && !/^문제/.test(await p.evaluate(() => document.activeElement.textContent)); i++) await p.keyboard.press("Tab");
    await p.keyboard.press("Enter"); ok(await show0(p) === "false", "키보드로 문제 보기");
  };
  const show0 = (p) => p.locator(".show").getAttribute("data-fixed");

  const jobs = { fit, wide: () => walk(1366, 768, "d"), phone: () => walk(390, 844, "m"), html, ddemo: () => demos(1366, 768, "d"), mdemo: () => demos(390, 844, "m"), keyboard };
  for (const w of [320, 390, 683, 768, 1024, 1366, 1920]) jobs[`layout${w}`] = () => layout(w);
  const list = Object.entries(jobs);
  await Promise.all(Array.from({ length: 7 }, async () => { for (let j; (j = list.shift()); ) try { await j[1](); } catch (e) { fails.push(`${j[0]} 중단: ${e.message.slice(0, 400)}`); } }));
  await b.close();
  console.log(fails.length ? fails.join("\n") : "모든 브라우저 검사 통과");
  process.exit(fails.length ? 1 : 0);
})();

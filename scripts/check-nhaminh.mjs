// PREVIEW_URL=http://127.0.0.1:4343 node scripts/check-nhaminh.mjs [outDir]
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/nhaminh";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4343";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (width, height, more = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...more });
  p.on("pageerror", e => ok(`${width} page error: ${e.message}`, false));
  await p.goto(`${base}/nha-minh.html`, { waitUntil: "load" });
  await p.waitForTimeout(500);
  return p;
};
const shots = async (p, name) => {
  const total = await p.evaluate(() => document.documentElement.scrollHeight), step = p.viewportSize().height - 80;
  for (let y = 0, i = 0; y < total && i < 14; y += step, i++) {
    await p.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y);
    await p.waitForTimeout(350);
    await p.screenshot({ path: `${out}/${name}-${String(i).padStart(2, "0")}.png` });
  }
};
const layout = async (p, w) => {
  const r = await p.evaluate(() => {
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    return {
      over: document.documentElement.scrollWidth - innerWidth,
      h1: document.querySelectorAll("h1").length,
      small: [...document.querySelectorAll("main *")].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).length,
      bent: [...document.querySelectorAll("main img")].filter(i => i.naturalWidth && vis(i) && Math.abs(i.offsetWidth / i.offsetHeight / (i.naturalWidth / i.naturalHeight) - 1) > .02).map(i => i.src),
      dash: /[–—]/.test(document.querySelector("main").innerText),
    };
  });
  ok(`${w}: no sideways overflow (${r.over})`, r.over <= 0);
  ok(`${w}: one h1`, r.h1 === 1);
  ok(`${w}: the sign fits`, await p.locator("h1").evaluate(e => e.getBoundingClientRect().right + 7 <= innerWidth));
  ok(`${w}: no text under 14px`, r.small === 0);
  ok(`${w}: images keep their proportions ${r.bent}`, !r.bent.length);
  ok(`${w}: no long dashes`, !r.dash);
};
const clips = async (p, w) => {
  const v = p.locator("#apps video"), n = await v.count(), at = [];
  for (let i = 0; i < n; i++) {
    await v.nth(i).evaluate(e => e.parentElement.scrollIntoView({ block: "center", behavior: "instant" }));
    at.push(await v.nth(i).evaluate(e => new Promise(r => { const t = Date.now(), id = setInterval(() => { if (e.currentTime > 1.3 || Date.now() - t > 9000) { clearInterval(id); r(e.currentTime); } }, 100); })));
  }
  ok(`${w}: clips reach their second screen (${at.map(t => t.toFixed(1))})`, n === 3 && at.every(t => t > 1.3));
};
const press = async (p, w, name) => {
  await p.locator("#checkin").scrollIntoViewIfNeeded();
  const b = p.getByRole("button", { name: "Đã uống rồi" });
  await b.scrollIntoViewIfNeeded();
  ok(`${w}: nothing announced before the press`, !(await p.locator("#checkin [role=status]").textContent()));
  await p.screenshot({ path: `${out}/${name}-before.png` });
  await b.click();
  await p.waitForFunction(() => [...document.querySelectorAll("#checkin video")].every(v => v.currentTime > 1.5), null, { timeout: 9000 }).catch(() => {});
  await p.waitForTimeout(1500);
  ok(`${w}: the answer is on screen`, await p.locator("#checkin [role=status] span").evaluate(e => { const b = e.getBoundingClientRect(); return b.top > 60 && b.bottom <= innerHeight; }));
  ok(`${w}: the press shows Dad took his pill`, (await p.locator("#checkin [role=status]").textContent()) === "Dad took his pill.");
  const t = await p.locator("#checkin video").evaluateAll(v => v.map(x => x.currentTime));
  ok(`${w}: both screens moved on (${t.map(x => x.toFixed(1))})`, t.length === 2 && t.every(x => x > 1.4));
  await p.screenshot({ path: `${out}/${name}-after.png` });
};

const p = await open(1440, 900);
await shots(p, "d"); await layout(p, 1440); await clips(p, 1440); await press(p, 1440, "d-checkin");
await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await p.getByRole("button", { name: "Watch the film" }).click();
const film = p.locator('iframe[src*="5CNx1tlCGSM"]');
ok("the film opens", await film.waitFor({ timeout: 5000 }).then(() => true, () => false));
await p.keyboard.press("Escape");
ok("Escape closes it", await film.waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false));
for (const n of ["Open the app", "Source code"]) ok(`${n} opens in a new tab`, (await p.getByRole("link", { name: n }).getAttribute("target")) === "_blank");
await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#nhaminh$/); await p.waitForTimeout(900);
const top = await p.evaluate(() => document.getElementById("nhaminh").getBoundingClientRect().top);
ok(`All work returns to the Nhà Mình window (top ${Math.round(top)})`, top > 40 && top < 400);
await p.locator('#nhaminh a[href*="nha-minh"], a#nhaminh').first().click(); await p.waitForURL(/nha-minh/);
ok("the window opens the page", await p.locator("h1").textContent() === "Nhà Mình");
await p.close();

const m = await open(390, 844, { hasTouch: true, isMobile: true });
await shots(m, "m"); await layout(m, 390); await clips(m, 390); await press(m, 390, "m-checkin"); await m.close();
for (const w of [320, 768, 1024, 1920]) { const q = await open(w, 900); await layout(q, w); await q.screenshot({ path: `${out}/w${w}.png` }); await q.close(); }
const r = await open(1440, 900, { reducedMotion: "reduce" });
await press(r, "reduced", "r-checkin");
ok("reduced: videos stay paused", await r.locator("main video").evaluateAll(v => v.every(x => x.paused)));
await r.close();
await browser.close();
console.log(fails.length ? `${fails.length} FAILED` : "all passed");
process.exit(fails.length ? 1 : 0);

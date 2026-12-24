// PREVIEW_URL=http://localhost:4354 node scripts/check-terra.mjs [outDir]   terra wall: drag, zoom, keyboard, touch, opened pieces, ratios, widths, door, reduced motion
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/terra", base = process.env.PREVIEW_URL || "http://localhost:4354";
const data = JSON.parse(await readFile("components/terra-wall/pieces.json", "utf8")), count = data.pieces.length + data.tools.length;
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (opts = {}, path = "/terra") => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  await p.route(/youtube/, r => r.abort());
  await p.goto(`${base}${path}`, { waitUntil: "load" });
  await p.waitForTimeout(250);
  return p;
};
const world = p => p.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector("#content > section > div")).transform); return { x: m.e, y: m.f, z: m.a, scroll: scrollY }; });
const box = async l => (await l.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };

const mouse = async () => {
  const p = await open(), dialog = p.locator("dialog");
  const drag = async (dx, dy, fast) => { await p.mouse.move(900, 500); await p.mouse.down(); await p.mouse.move(900 + dx, 500 + dy, { steps: fast ? 4 : 10 }); if (!fast) await p.waitForTimeout(120); await p.mouse.up(); };
  await drag(-500, 0); await p.waitForTimeout(100); const a = await world(p);
  ok(`dragging moves the wall (${Math.round(a.x)}px) and opens nothing`, Math.abs(a.x + 500) < 12 && !(await dialog.isVisible()));
  await drag(-300, 0, true); await p.waitForTimeout(1500); const b = await world(p);
  ok(`a quick throw carries on (${Math.round(b.x - a.x)}px)`, b.x - a.x < -320);
  await p.mouse.wheel(0, 260); await p.waitForTimeout(250); const c = await world(p);
  ok(`the wheel scrolls the page (${c.scroll}px) and leaves the wall`, c.scroll > 200 && c.x === b.x && c.z === 1);
  await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(700, 400);
  await p.mouse.wheel(300, 0); await p.waitForTimeout(150); const d = await world(p);
  ok("a sideways wheel moves the wall", Math.abs(d.x - c.x + 300) < 3);
  await p.keyboard.down("Control"); await p.mouse.wheel(0, -120); await p.keyboard.up("Control"); await p.waitForTimeout(250); const e = await world(p);
  ok(`ctrl and wheel zooms (${e.z.toFixed(2)}) without scrolling`, e.z > 1.2 && e.scroll === 0);
  const plus = p.getByRole("button", { name: "Zoom in" }), minus = p.getByRole("button", { name: "Zoom out" });
  for (let i = 0; i < 6 && await plus.isEnabled(); i++) { await plus.click(); await p.waitForTimeout(700); }
  await p.waitForTimeout(400); const f = await world(p); await p.screenshot({ path: `${out}/zoomed.png` });
  ok(`the buttons zoom to ${f.z}, and big pictures load`, f.z === 4 && await p.evaluate(() => [...document.querySelectorAll("#content section img")].some(i => /\/terra-wall\/(?!.*-s\.webp)/.test(i.currentSrc))));
  await drag(200, 160); ok("a zoomed wall drags both ways", Math.abs((await world(p)).y - f.y) > 60);
  for (let i = 0; i < 6 && await minus.isEnabled(); i++) { await minus.click(); await p.waitForTimeout(700); }
  const g = await world(p); ok("zooming out shows the full height again", g.z === 1 && Math.abs(g.y) < 1);
  const strip = await box(p.locator("svg[preserveAspectRatio=none]"));
  await p.mouse.click(strip.x + strip.width - 4, strip.y + 20); await p.waitForTimeout(1100);
  const end = await p.evaluate(() => document.querySelector("#content > section > div").getBoundingClientRect().right - innerWidth);
  ok(`the strip jumps to the far end, no bare space after it (${end.toFixed(1)})`, Math.abs(end) < 2);
  await p.getByRole("button", { name: "Tools", exact: true }).click(); await p.waitForTimeout(1200);
  const tool = p.getByRole("button", { name: /^Article publisher/ }), t = await box(tool);
  ok("a filter dims the rest and goes to its pieces", t.x >= -t.width / 2 && t.x < 1440 && +(await p.locator("#payslips").evaluate(e => getComputedStyle(e).opacity)) < .2);
  await tool.click(); ok("a tool opens", await dialog.isVisible());
  await dialog.getByRole("button", { name: "Publish", exact: true }).click(); await p.waitForTimeout(1200);
  ok("Publish brings the article out", (await dialog.getByRole("status").allTextContents()).includes("Article published") && await dialog.locator("img").isVisible());
  await p.mouse.click(8, 450); ok("a press beside it closes it", !(await dialog.isVisible()));
  await p.getByRole("button", { name: "All", exact: true }).click();
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#terra$/); ok("All work returns to the terra window", true);
  await p.close();
};
const keyboard = async () => {
  const p = await open(), dialog = p.locator("dialog");
  await p.locator("#content > section").focus(); await p.keyboard.press("ArrowRight"); const a = await world(p);
  await p.keyboard.press("+"); const b = await world(p); await p.keyboard.press("-"); await p.keyboard.press("Home");
  ok("arrow keys move and plus zooms", a.x < -300 && b.z > 1.3 && (await world(p)).x === 0);
  const seen = new Set(), off = [], small = [];
  for (let i = 0; i < count + 6; i++) {
    await p.keyboard.press("Tab");
    const r = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), s = document.querySelector("#content > section"), c = s.getBoundingClientRect(); return { id: e.id, inside: s.contains(e), on: r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1, w: r.width, h: r.height }; });
    if (!r.inside) break;
    if (r.id) seen.add(r.id); if (!r.on) off.push(r.id || "link"); if (r.w < 40 || r.h < 40) small.push(r.id);
  }
  ok(`Tab reaches all ${seen.size} pieces, each in view ${off}, none too small ${small}`, seen.size === count + 1 && !off.length && !small.length);
  await p.locator("#payslips").focus(); await p.keyboard.press("Enter");
  ok("Enter opens a piece at once", await dialog.isVisible() && await p.evaluate(() => !document.querySelector("dialog").getAnimations().length));
  const title = () => dialog.getByRole("heading").textContent(), t0 = await title();
  await p.keyboard.press("ArrowRight"); const t1 = await title(); await p.keyboard.press("ArrowLeft");
  ok("arrow keys go through the pieces", t0 !== t1 && t0 === await title());
  await p.keyboard.press("ArrowRight"); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  ok("Escape closes and focus stays on the last piece", !(await dialog.isVisible()) && await p.evaluate(t => document.activeElement.getAttribute("aria-label")?.endsWith(t), t1));
  await p.close();
};
const pieces = async (width, height, part) => {
  const p = await open({ viewport: { width, height } }), dialog = p.locator("dialog"), bad = [];
  await p.evaluate(() => document.getElementById("chart").click());
  const total = count + 1; let links = 0, videos = 0;
  for (let i = 0; i < total; i++) {
    if (i % 2 === part) {
      const r = await dialog.evaluate(async d => {
        const img = d.querySelector("img[src*='terra-wall']:not([src*='-s.'])"); if (img) await img.decode().catch(() => {});
        const f = d.querySelector("iframe"), a = d.querySelector("a"), b = (img ?? f)?.getBoundingClientRect(), n = d.scrollWidth - d.clientWidth;
        const cut = [...d.querySelectorAll("h2,p,a,button")].some(e => e.scrollWidth > e.clientWidth + 1);
        return { t: d.querySelector("h2").textContent, img: !!img, ratio: img ? Math.abs(b.width / b.height / (img.naturalWidth / img.naturalHeight) - 1) : 0, w: b?.width ?? 999, h: b?.height ?? 999, src: f?.src, link: a?.href, over: n, cut };
      });
      if (r.link) links++; if (r.src) videos++;
      if (!(r.ratio < .015) || r.w < 120 || r.h < 60 || r.over > 0 || r.cut || (r.src && !r.src.startsWith("https://www.youtube-nocookie.com/embed/")) || (r.link && !/^https:\/\/(terra-plat\.vn|www\.linkedin\.com|www\.youtube\.com)\//.test(r.link))) bad.push(JSON.stringify(r));
    }
    if (i < total - 1) await dialog.getByRole("button", { name: "Next" }).evaluate(b => b.click());
  }
  ok(`${width}px, half ${part + 1}: opened pieces whole and inside, ${links} links, ${videos} videos ${bad}`, !bad.length && links > 20 && videos > 3 && await dialog.getByRole("button", { name: "Next" }).isDisabled());
  await p.close();
};
const shape = async (width, height) => {
  const p = await open({ viewport: { width, height } }), wide = width > 820 && height >= 600;
  const r = await p.evaluate(async () => {
    const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const back = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
    const texts = [...document.querySelectorAll("main *")].filter(e => !(e instanceof SVGElement) && e.checkVisibility() && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const low = texts.filter(e => { if (e.disabled) return false; const a = lum(getComputedStyle(e).color), b = lum(back(e)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5; }).map(e => e.textContent.slice(0, 30));
    const small = texts.filter(e => parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.slice(0, 20));
    const spill = [...document.querySelectorAll("main [data-kind=tool], #content > section > div > div:first-child, main dl")].filter(e => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2 || (e.dataset.kind && Math.abs(e.offsetWidth / e.offsetHeight / eval(getComputedStyle(e).aspectRatio.replace("auto", "")) - 1) > .02)).map(e => e.id || e.textContent.slice(0, 20));
    const imgs = [...document.querySelectorAll("main img")]; imgs.forEach(i => { i.loading = "eager"; });
    await Promise.all(imgs.map(i => i.decode().catch(() => {})));
    const bent = imgs.filter(i => !i.naturalWidth || Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > .02).map(i => i.src.split("/").pop());
    const tiny = [...document.querySelectorAll("main button, main a")].filter(b => b.checkVisibility() && (b.offsetWidth < 40 || b.offsetHeight < 40)).map(b => b.id || b.textContent);
    return { low, small, spill, bent, tiny, n: imgs.length, over: document.documentElement.scrollWidth - innerWidth, dash: /[–—]/.test(document.body.innerText) };
  });
  ok(`${width}x${height}: ${r.n} pictures whole ${r.bent}; contrast ${r.low}; small text ${r.small}; spilling ${r.spill}; targets ${r.tiny}; sideways ${r.over}`, r.n === data.pieces.length && ![r.bent, r.low, r.small, r.spill, r.tiny].some(x => x.length) && r.over <= 0 && !r.dash);
  if (!wide) ok(`${width}x${height}: runs down the page`, await p.evaluate(() => { const t = id => document.getElementById(id).getBoundingClientRect().top; return t("japan") < t("dependents") && t("dependents") < t("party") && t("party") > innerHeight * 5; }));
  await p.close();
};
const touch = async () => {
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Input.synthesizeScrollGesture", { x: 200, y: 600, yDistance: -900, speed: 3000 });
  ok(`a finger scrolls the phone page (${await p.evaluate(() => Math.round(scrollY))}px)`, await p.evaluate(() => scrollY) > 500);
  await p.locator("#womens-day").scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  ok("the strip names the month", /2026/.test(await p.locator("output").textContent()));
  await p.locator("#womens-day").tap(); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/phone-open.png` });
  ok("a tap opens a piece", await p.locator("dialog").isVisible());
  await p.getByRole("button", { name: "Close" }).tap();
  const s = await box(p.locator("svg[preserveAspectRatio=none]")); await p.touchscreen.tap(s.x + s.width * .4, s.y + 20); await p.waitForTimeout(500);
  ok(`the strip jumps to a month (${await p.locator("output").textContent()})`, /2025/.test(await p.locator("output").textContent()));
  await p.close();
  const t = await open({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true }), c = await t.context().newCDPSession(t);
  await c.send("Input.synthesizeScrollGesture", { x: 900, y: 500, xDistance: -400, speed: 2000 }); await t.waitForTimeout(300); const a = await world(t);
  await c.send("Input.synthesizeScrollGesture", { x: 900, y: 500, yDistance: -300, speed: 2000 }); await t.waitForTimeout(300); const b = await world(t);
  ok(`tablet: a finger moves the wall sideways (${Math.round(a.x)}px) and scrolls the page up and down (${Math.round(b.scroll)}px)`, a.x < -250 && b.scroll > 200);
  await t.evaluate(() => scrollTo(0, 0));
  await c.send("Input.synthesizePinchGesture", { x: 700, y: 400, scaleFactor: 2, relativeSpeed: 800 }); await t.waitForTimeout(300);
  ok(`tablet: a pinch zooms the wall (${(await world(t)).z.toFixed(2)})`, (await world(t)).z > 1.4);
  await t.close();
};
const door = async width => {
  const p = await browser.newPage({ viewport: { width, height: 900 } });
  await p.addInitScript(() => addEventListener("pagereveal", e => { window.door = false; e.viewTransition?.ready.then(() => { const n = document.getAnimations().map(a => a.effect.pseudoElement || ""); window.door = ["old", "new"].every(k => n.includes(`::view-transition-${k}(door-terra)`)); }, () => {}); }));
  await p.goto(`${base}/`, { waitUntil: "load" }); await p.waitForTimeout(300);
  await p.getByRole("link", { name: "Inside the terra work" }).first().click(); await p.waitForURL(/terra$/); await p.waitForTimeout(800);
  const go = await p.evaluate(() => window.door);
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#terra$/); await p.waitForTimeout(800);
  ok(`${width}px: door opens ${go} and returns ${await p.evaluate(() => window.door)}`, go && await p.evaluate(() => window.door));
  await p.close();
};
const reduced = async () => {
  const p = await open({ reducedMotion: "reduce" });
  const quiet = () => p.evaluate(() => !document.getAnimations().some(a => a.playState === "running") && !document.querySelector("main canvas"));
  await p.getByRole("button", { name: "Zoom in" }).click(); const z = (await world(p)).z;
  await p.locator("#film-1").evaluate(e => e.click()); const a = await quiet(); await p.keyboard.press("Escape");
  await p.locator("#publisher").evaluate(e => e.click()); await p.getByRole("button", { name: "Publish", exact: true }).click();
  ok(`reduced motion: zoom ${z.toFixed(1)}, opening and publishing happen at once`, z > 1.5 && a && await quiet());
  await p.close();
};
await Promise.all([mouse(), keyboard(), touch()]);
await Promise.all([pieces(1440, 900, 0), pieces(390, 844, 1), reduced()]);
for (const set of [[[1440, 900], [390, 844], [320, 640]], [[1920, 1080], [1024, 768], [768, 1024]], [[844, 390], [1280, 640]]]) await Promise.all(set.map(s => shape(...s)));
await door(1440); await door(390);
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }

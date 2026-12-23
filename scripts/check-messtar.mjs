// node scripts/check-messtar.mjs [outDir]   Messtar page: copy, instruments, checker, cards, dragging, image proportions, narrow screens, reduced motion, doors
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/messtar";
const base = process.env.PREVIEW_URL || "http://localhost:4345";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (opts) => {
  const p = await browser.newPage(opts);
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  p.on("console", m => { if (m.type() === "error") ok(`console: ${m.text().slice(0, 160)}`, false); });
  await p.goto(`${base}/messtar.html`, { waitUntil: "load" });
  await p.waitForTimeout(500);
  return p;
};
const shapes = p => p.evaluate(() => [...document.querySelectorAll("main img")].map(i => {
  const c = getComputedStyle(i), w = parseFloat(c.width), h = parseFloat(c.height);
  return { src: i.src.split("/").pop(), off: Math.abs(w / h / (i.naturalWidth / i.naturalHeight) - 1), scale: w / i.naturalWidth };
}).filter(x => x.off > .012 || x.scale > 1.01));

const desktop = async () => {
  const p = await open({ viewport: { width: 1440, height: 900 } });
  await p.evaluate(async () => { document.querySelectorAll("img").forEach(i => { i.loading = "eager"; }); await Promise.all([...document.images].map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; }))); });
  const bad = await shapes(p);
  ok(`every image keeps its proportions and is not enlarged ${JSON.stringify(bad)}`, !bad.length);
  const words = await p.evaluate(() => { const all = e => e.innerText.split(/\s+/).filter(Boolean).length, m = document.querySelector("main"); return all(m) - [...m.querySelectorAll("span[aria-live], b[aria-hidden]")].reduce((n, e) => n + all(e), 0); });
  ok(`visible words: ${words}`, words === 133);
  const screen = () => p.locator("#hero img[data-on=true]").evaluate(i => i.src.split("/").pop());
  for (const [name, file] of [["Tử Vi", "tuvi"], ["Numerology", "numerology"], ["Tarot", "tarot"], ["I Ching", "iching"], ["Lunar calendar", "today"], ["Western astrology", "chart"]]) {
    await p.locator("#hero").getByRole("button", { name }).click();
    ok(`${name} opens its screen`, (await screen()) === `${file}.webp`);
  }
  await p.locator("#hero").getByRole("button", { name: "I Ching" }).focus();
  await p.keyboard.press("Enter");
  ok("an instrument works from the keyboard", (await screen()) === "iching.webp");
  const verdict = () => p.locator("#checker strong").textContent();
  ok("first sentence is kept", (await verdict()) === "Kept");
  await p.getByRole("button", { name: /^Venus in Aries/ }).click();
  ok("Venus in Aries is rejected and Venus is marked", (await verdict()) === "Rejected" && /Venus/.test(await p.locator("#checker li[data-hit]").textContent()));
  await p.getByRole("button", { name: /lottery/ }).click();
  ok("the lottery is rejected with no fact marked", (await verdict()) === "Rejected" && !(await p.locator("#checker li[data-hit]").count()));
  const fool = p.getByRole("button", { name: /The Fool/ });
  await fool.click();
  ok("a card turns over", (await fool.getAttribute("aria-pressed")) === "true");
  await p.waitForTimeout(600);
  const a = await fool.boundingBox();
  await p.mouse.move(a.x + 60, a.y + 60); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + 180, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(500);
  const b = await fool.boundingBox();
  ok(`a card can be pushed (${Math.round(b.y - a.y)}px) without turning`, b.y - a.y > 100 && (await fool.getAttribute("aria-pressed")) === "true");
  const line = await p.evaluate(() => { const i = document.querySelector("#accuracy i").getBoundingClientRect().width, m = document.querySelector("#accuracy img[alt*=moon]").getBoundingClientRect().width; return i / m * 1865; });
  ok(`the line on the Moon is ${line.toFixed(1)} arcseconds wide`, Math.abs(line - 16.5) < .6);
  ok("Open Messtar points to the app", (await p.getByRole("link", { name: "Open Messtar" }).getAttribute("href")) === "https://messtar.app");
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#messtar$/); await p.waitForTimeout(900);
  const top = await p.evaluate(() => document.getElementById("messtar").getBoundingClientRect().top);
  ok(`All work returns to the Messtar window (top ${Math.round(top)})`, top > 0 && top < 500);
  await p.close();
};
const narrow = async () => {
  for (const width of [390, 360, 320, 768, 880, 1024, 1280, 1920]) {
    const p = await open({ viewport: { width, height: 844 }, hasTouch: width < 800 });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(`no sideways scroll at ${width} (${over})`, over <= 0);
    const small = await p.evaluate(() => [...document.querySelectorAll("main button, main a")].filter(e => { const b = e.getBoundingClientRect(); return b.height < 44 || b.width < 44; }).length);
    ok(`touch targets at ${width}`, !small);
    const hit = await p.evaluate(() => {
      const r = document.createRange(); r.selectNodeContents(document.querySelector("#hero h1"));
      const a = r.getBoundingClientRect(), b = document.querySelector("#hero img[data-on=true]").getBoundingClientRect();
      return a.right > b.left - 8 && a.bottom > b.top;
    });
    ok(`the name stays clear of the phone at ${width}`, !hit);
    await p.screenshot({ path: `${out}/top-${width}.png` });
    await p.close();
  }
};
const still = async () => {
  const p = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  ok("reduced motion turns transitions off", await p.evaluate(() => [...document.querySelectorAll("main *")].every(e => getComputedStyle(e).transitionDuration.split(",").every(t => parseFloat(t) === 0))));
  await p.close();
};
await desktop();
await narrow();
await still();
await browser.close();
console.log(fails.length ? `${fails.length} failed` : "all ok");
process.exit(fails.length ? 1 : 0);

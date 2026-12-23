// node scripts/check-ielts.mjs   /ielts-studio: question, writing sheets, loose objects, narrow bar, door, reduced motion
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.PREVIEW_URL || "http://localhost:4347", url = `${base}/ielts-studio`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
setTimeout(() => { console.log("FAIL stopped after 90 s"); process.exit(1); }, 90000).unref();
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (width, opts = {}) => {
  const p = await browser.newPage({ viewport: { width, height: 900 }, ...opts });
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  await p.goto(url, { waitUntil: "load" }); await p.waitForTimeout(400);
  return p;
};

const p = await open(1440);
const button = name => p.getByRole("button", { name, exact: true });
const note = p.locator("#question [aria-live]");
ok("no answer before a choice", !(await note.innerText()));
await button("True").click();
ok("a wrong pick is marked and explained", await button("True").getAttribute("data-wrong") === "true" && (await note.innerText()).startsWith("Not Given."));
await button("Not Given").focus(); await p.keyboard.press("Enter");
ok("the right pick works from the keyboard", await button("Not Given").getAttribute("aria-pressed") === "true" && !await p.locator("[data-wrong]").count());
for (const n of [2, 1]) {
  await button(`Task ${n}`).click();
  const front = await p.waitForFunction(n => { const t = [...document.querySelectorAll("#writing button")].find(b => b.textContent === `Task ${n}`).parentElement; t.scrollIntoView({ block: "center", behavior: "instant" }); const r = t.getBoundingClientRect(); return t.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }, n, { timeout: 4000 }).then(() => true, () => false);
  ok(`Task ${n} comes to the front`, front);
  await p.waitForTimeout(400); const [x1, x2] = await Promise.all([1, 2].map(i => button(`Task ${i}`).boundingBox())); ok(`tabs apart with Task ${n} on top`, x2.x > x1.x + x1.width);
}
const flash = p.getByRole("button", { name: "Flip the vocabulary card" });
await flash.click(); ok("the card flips", await flash.getAttribute("aria-pressed") === "true");
const drag = async (el, name) => {
  await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  const a = await el.boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2;
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 90, y - 60, { steps: 8 }); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(500);
  const b = await el.boundingBox(); ok(`${name} can be dragged (${Math.round(b.x - a.x)}px)`, b.x - a.x > 60);
};
await drag(flash, "the card"); ok("dragging does not flip it", await flash.getAttribute("aria-pressed") === "true");
await drag(p.locator("#contents img").first(), "a print");
await drag(p.locator("#question div:has(> svg)"), "the pen");
await p.evaluate(async () => { for (const i of document.images) { i.loading = "eager"; await i.decode().catch(() => {}); } });
const off = await p.evaluate(() => [...document.querySelectorAll("main img")].map(i => +(i.offsetWidth / i.offsetHeight / (i.naturalWidth / i.naturalHeight)).toFixed(3)));
ok(`images keep their ratio (${off})`, off.every(r => Math.abs(r - 1) < .01));
const words = await p.evaluate(() => { for (const e of document.querySelectorAll("main [aria-hidden=true]")) e.remove(); return document.querySelector("main").innerText.split(/\s+/).filter(Boolean).length; });
console.log("visible words in main:", words);
await p.close();

for (const width of [320, 360, 390, 768, 861, 1024]) {
  const q = await open(width);
  const r = await q.evaluate(() => {
    const [n, v] = document.querySelector("header").querySelectorAll(":scope > a, :scope > nav");
    const small = [...document.querySelectorAll("main a, main button")].filter(b => b.offsetHeight < 44).map(b => b.textContent);
    return { gap: Math.round(v.getBoundingClientRect().left - n.getBoundingClientRect().right), over: document.documentElement.scrollWidth - innerWidth, small };
  });
  ok(`${width}px fits ${JSON.stringify(r)}`, r.gap >= 6 && r.over <= 0 && !r.small.length);
  await q.close();
}
const still = await open(1440, { reducedMotion: "reduce" });
await still.getByRole("button", { name: "True", exact: true }).click();
ok("reduced motion: nothing animates", await still.evaluate(() => document.getAnimations().length) === 0);
await still.close();

for (const width of [1440, 390]) {
  const d = await browser.newPage({ viewport: { width, height: 900 } });
  await d.addInitScript(() => addEventListener("pagereveal", e => { window.door = false; e.viewTransition?.ready.then(() => { const parts = document.getAnimations().map(a => a.effect.pseudoElement || ""); window.door = ["old", "new"].every(k => parts.includes(`::view-transition-${k}(door-ielts)`)); }, () => {}); }));
  await d.goto(`${base}/`, { waitUntil: "load" }); await d.waitForTimeout(300);
  await d.locator('a[href^="/ielts-studio"]').first().click(); await d.waitForURL(/ielts-studio/); await d.waitForTimeout(700);
  const go = await d.evaluate(() => window.door);
  await d.getByRole("link", { name: "All work" }).click(); await d.waitForURL(/#ielts$/); await d.waitForTimeout(700);
  ok(`door at ${width}: in ${go}, back ${await d.evaluate(() => window.door)}`, go && await d.evaluate(() => window.door));
  await d.close();
}
await browser.close();
console.log(fails.length ? `${fails.length} failed` : "all passed");
process.exit(fails.length ? 1 : 0);

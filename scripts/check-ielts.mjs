// node scripts/check-ielts.mjs   /ielts-studio: answer sheet, pencil, name, question 1, red pen, sizes, touch, reduced motion, door
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.PREVIEW_URL || "http://localhost:4352", url = `${base}/ielts-studio`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
setTimeout(() => { console.log("FAIL stopped after 90 s"); process.exit(1); }, 90000).unref();
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (width, height, opts = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...opts });
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  await p.goto(url, { waitUntil: "load" }); return p;
};
/** Bubbles that are dark in the middle, as "col,row". */
const shaded = p => p.evaluate(() => {
  const c = document.querySelector("#hero canvas"), g = c.getContext("2d"), cols = c.clientWidth >= 900 ? 36 : 19, cell = c.width / cols, out = [];
  for (let r = 0; (r + 1) * cell <= c.height; r++) for (let k = 0; k < cols; k++) { const n = Math.round(cell * .3), d = g.getImageData(Math.round((k + .5) * cell - n / 2), Math.round((r + .5) * cell - n / 2), n, n).data; let a = 0; for (let i = 3; i < d.length; i += 4) a += d[i]; if (a / (n * n) > 110) out.push(`${k},${r}`); }
  return out;
});
const settled = async (p, want, ms = 6000) => { const end = Date.now() + ms; let n; do { n = (await shaded(p)).length; if (want(n)) return n; await p.waitForTimeout(120); } while (Date.now() < end); return -n; };

async function play(width, height) {
  const phone = width < 600, tag = `${width}: `, p = await open(width, height, phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {});
  const word = phone ? 60 : 105, cell = width / (phone ? 19 : 36);
  const full = await settled(p, n => n >= word); ok(`${tag}IELTS is shaded (${full} bubbles)`, full === word);
  const row = phone ? 12 : 11, from = phone ? 9 : 20, y = 60 + (row + .5) * cell, x = c => (c + .5) * cell;
  const cdp = phone && await p.context().newCDPSession(p);
  const swipe = async (x0, y0, x1, y1) => { const t = (type, a, b) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: a, y: b }] }); await t("touchStart", x0, y0); for (let i = 1; i <= 10; i++) { await t("touchMove", x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await p.waitForTimeout(16); } await t("touchEnd"); };
  const drag = async (a, b) => { if (phone) return swipe(x(a), y, x(b), y); await p.mouse.move(x(a), y); await p.mouse.down(); await p.mouse.move(x(b), y, { steps: 5 }); await p.mouse.up(); };
  await drag(from, from + 5);
  const more = await settled(p, n => n >= word + 6, 2500); ok(`${tag}one drag shades six (${more - word})`, more === word + 6);
  await drag(from + 5, from + 3); const less = await settled(p, n => n <= word + 3, 2500); ok(`${tag}dragging from a shaded one rubs out (${less - word})`, less === word + 3);
  if (phone) {
    await p.touchscreen.tap(x(3), y); ok(`${tag}a tap shades one`, await settled(p, n => n >= word + 4, 2500) === word + 4);
    await swipe(x(6), 640, x(6), 340); await p.waitForTimeout(500);
    ok(`${tag}a vertical swipe scrolls and shades nothing`, await p.evaluate(() => scrollY) > 100 && (await shaded(p)).length === word + 4);
    await swipe(x(6), y + 200, x(6), y - 40); await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(200);
  }
  await p.locator("#name").focus(); await p.keyboard.type("Ánh"); await p.waitForTimeout(2600);
  const said = p.locator("#hero [role=status]"), name = await shaded(p);
  ok(`${tag}typing a name shades it (${name.length})`, name.length > 25 && (await said.innerText()).startsWith("ANH "));
  await p.getByRole("button", { name: "Rub it all out" }).click(); ok(`${tag}rubbing out clears the sheet`, await settled(p, n => n === 0) === 0 || !(await shaded(p)).length);
  await p.getByRole("button", { name: "Write IELTS" }).click(); ok(`${tag}IELTS comes back`, await settled(p, n => n >= word) === word);

  const btn = name => p.getByRole("button", { name, exact: true }), note = p.locator("#question [role=status]");
  ok(`${tag}no answer before a choice`, !(await note.innerText()));
  await btn("True").click(); await p.waitForTimeout(3300);
  ok(`${tag}a wrong pick is announced`, /^Wrong\.\s+Not Given\./.test(await note.textContent()));
  const red = await p.evaluate(() => {
    const sec = document.querySelector("#question"), o = sec.getBoundingClientRect(), lines = [...sec.querySelectorAll("svg g > path")].map(e => e.getBBox()), hit = el => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter(q => q.width > 1).every(q => lines.some(b => Math.abs(b.y + b.height / 2 - (q.bottom - o.top + 1)) < 6 && b.x <= q.left - o.left + 2 && b.x + b.width >= q.right - o.left - 2)); };
    const a = sec.querySelector("[data-answer]").getBoundingClientRect();
    return { claim: hit(sec.querySelector("[data-claim]")), cost: hit(sec.querySelector("[data-cost]")), ring: lines.some(b => b.x < a.left - o.left && b.x + b.width > a.right - o.left && b.y < a.top - o.top + 6 && b.y + b.height > a.bottom - o.top - 6) };
  });
  ok(`${tag}red pen is on the right words ${JSON.stringify(red)}`, red.claim && red.cost && red.ring);
  await btn("False").click({ force: true }); ok(`${tag}the first answer stands`, await btn("True").getAttribute("aria-pressed") === "true");
  await btn("Rub it out and try again").focus(); await p.keyboard.press("Enter");
  ok(`${tag}trying again returns to the options`, await p.evaluate(() => document.activeElement.textContent.includes("True")) && !(await note.innerText()));
  await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Space"); await p.waitForTimeout(300);
  ok(`${tag}the right pick works from the keyboard`, (await note.textContent()).startsWith("Correct!") && !await p.locator("[data-wrong]").count());
  const stops = await p.evaluate(() => [...document.querySelectorAll("main a, main button, main input, main [tabindex='0']")].length);
  ok(`${tag}bubbles stay out of the tab order (${stops} stops)`, stops <= 8);
  await p.close();
}
async function sizes() {
  for (const width of [320, 360, 390, 768, 899, 901, 1024, 1100, 1200, 1340, 1440, 1920]) {
    const q = await open(width, width < 600 ? 780 : 900); await q.waitForTimeout(150);
    await q.getByRole("button", { name: "Not Given", exact: true }).click(); await q.waitForTimeout(80);
    const r = await q.evaluate(() => {
      const card = document.querySelector("h1").parentElement, out = [...card.children].some(e => { const a = e.getBoundingClientRect(), b = card.getBoundingClientRect(); return a.top < b.top + 8 || a.bottom > b.bottom - 8 || a.right > b.right; });
      const m = [...document.querySelectorAll("#question p span")].find(e => e.textContent === "only the cost").getBoundingClientRect(), ask = document.querySelector("[role=group]").parentElement.getBoundingClientRect();
      return { over: document.documentElement.scrollWidth - innerWidth, card: out, note: m.right > ask.left && m.bottom > ask.top, paper: document.querySelector("#question").getBoundingClientRect().top < card.getBoundingClientRect().bottom, small: [...document.querySelectorAll("main a, main button, main input")].filter(b => b.offsetHeight < 44).map(b => b.textContent) };
    });
    ok(`${width}px fits ${JSON.stringify(r)}`, r.over <= 0 && !r.card && !r.paper && !r.small.length && (width < 900 || !r.note));
    await q.close();
  }
}
async function still() {
  const p = await open(1440, 900, { reducedMotion: "reduce" }); await p.waitForTimeout(500);
  ok("reduced motion: IELTS is there at once", (await shaded(p)).length === 105);
  await p.getByRole("button", { name: "True", exact: true }).click(); await p.waitForTimeout(120);
  ok("reduced motion: nothing animates, marks are shown", await p.evaluate(() => document.getAnimations().length === 0 && getComputedStyle(document.querySelector("#question mask path")).strokeDashoffset === "0px"));
  const off = await p.evaluate(async () => { const im = [...document.querySelectorAll("main img, footer img")]; for (const i of im) { i.loading = "eager"; await i.decode().catch(() => {}); } return im.filter(i => getComputedStyle(i).objectFit !== "cover").map(i => i.offsetWidth / i.offsetHeight / (i.naturalWidth / i.naturalHeight)); });
  ok(`images keep their ratio (${off})`, off.every(r => Math.abs(r - 1) < .01)); await p.close();
}
async function doors(width) {
  const d = await browser.newPage({ viewport: { width, height: 900 } });
  await d.addInitScript(() => addEventListener("pagereveal", e => { window.door = false; e.viewTransition?.ready.then(() => { const parts = document.getAnimations().map(a => a.effect.pseudoElement || ""); window.door = ["old", "new"].every(k => parts.includes(`::view-transition-${k}(door-ielts)`)); }, () => {}); }));
  await d.goto(`${base}/`, { waitUntil: "load" }); await d.waitForTimeout(300);
  await d.locator('a[href^="/ielts-studio"]').first().click(); await d.waitForURL(/ielts-studio/); await d.waitForTimeout(700);
  const go = await d.evaluate(() => window.door);
  await d.getByRole("link", { name: "All work" }).click(); await d.waitForURL(/#ielts$/); await d.waitForTimeout(700);
  const back = await d.evaluate(() => window.door); ok(`door at ${width}: in ${go}, back ${back}`, go && back);
  await d.close();
}
const parts = { play: () => play(1440, 900), phone: () => play(390, 844), sizes, rest: async () => { await still(); await doors(1440); await doors(390); } };
const only = process.argv.slice(2);
await Promise.all(Object.entries(parts).filter(([k]) => !only.length || only.includes(k)).map(([k, f]) => f().catch(e => ok(`${k}: ${e.message.split("\n")[0]}`, false))));
await browser.close();
console.log(fails.length ? `${fails.length} failed` : "all passed");
process.exit(fails.length ? 1 : 0);

// node scripts/check-messtar.mjs [desktop|phone|widths|still|clear] [outDir]   Messtar page. No part named: runs all, one after the other.
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const PARTS = ["desktop", "phone", "widths", "still", "clear"];
const part = PARTS.includes(process.argv[2]) ? process.argv[2] : null;
const out = process.argv[part ? 3 : 2] || "artifacts/messtar";
const base = process.env.PREVIEW_URL || "http://localhost:4351";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const open = async opts => {
  const p = await browser.newPage(opts);
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  p.on("console", m => { if (m.type() === "error") ok(`console: ${m.text().slice(0, 160)}`, false); });
  await p.goto(`${base}/messtar.html`, { waitUntil: "load" });
  await p.waitForTimeout(600);
  return p;
};
const shot = (p, name) => p.screenshot({ path: `${out}/${name}.png` });
const toCards = async p => {
  const y = await p.evaluate(() => document.querySelector("[data-stage]").getBoundingClientRect().top + scrollY - 60);
  await p.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y);
  await p.waitForSelector("[data-stage=ready]", { timeout: 9000 });
  await p.waitForTimeout(1500);
};
const drawn = p => p.locator("#cards [aria-live]").textContent();
const angle = p => p.evaluate(() => Number(/rotate\((-?[\d.]+)deg/.exec(document.querySelector("#hero svg[class*=ring]").style.transform)[1]));
const loaded = p => p.evaluate(async () => { document.querySelectorAll("img").forEach(i => { i.loading = "eager"; }); await Promise.all([...document.images].map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; }))); });
const shapes = p => p.evaluate(() => [...document.querySelectorAll("main img")].filter(i => i.offsetParent).map(i => {
  const c = getComputedStyle(i), w = parseFloat(c.width), h = parseFloat(c.height);
  return { src: i.src.split("/").pop(), off: Math.abs(w / h / (i.naturalWidth / i.naturalHeight) - 1), scale: w / i.naturalWidth };
}).filter(x => !(x.off < .012 && x.scale < 1.01)).map(x => `${x.src} ${x.off.toFixed(3)} x${x.scale.toFixed(2)}`));
/** Every card must have a part that can be hit, at least `min` wide. */
const reach = (p, min) => p.evaluate(min => [...document.querySelectorAll("[data-card]")].filter(b => {
  if (b.getAttribute("aria-pressed") === "true") return false;
  const r = b.getBoundingClientRect();
  let best = 0;
  for (let y = r.top + 4; y < r.bottom; y += 6) for (let x = Math.max(0, r.left), run = 0; x < Math.min(innerWidth, r.right); x += 2) {
    run = document.elementFromPoint(x, y)?.closest("[data-card]") === b ? run + 2 : 0;
    best = Math.max(best, run);
  }
  return best < min;
}).map(b => b.getAttribute("aria-label")), min);

const parts = {
  desktop: async () => {
    const p = await open({ viewport: { width: 1440, height: 900 } });
    const a0 = await angle(p); await p.waitForTimeout(2500);
    const a1 = await angle(p);
    ok(`the sky turns by itself (${(a1 - a0).toFixed(1)} degrees)`, a1 > a0);
    await p.mouse.move(400, 330); await p.mouse.down(); await p.mouse.move(700, 230, { steps: 10 });
    const a2 = await angle(p); await p.mouse.up();
    ok(`dragging turns the sky (${(a2 - a1).toFixed(1)} degrees)`, a2 - a1 > 12);
    ok("the hint leaves after a drag", await p.evaluate(() => "done" in document.querySelector("#hero > p").dataset));
    await p.getByRole("slider", { name: "Turn the sky" }).focus();
    const a3 = await angle(p); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(60);
    ok("arrow keys turn the sky", a3 - (await angle(p)) > 20);
    ok("Open Messtar points to the app", (await p.getByRole("link", { name: "Open Messtar" }).getAttribute("href")) === "https://messtar.app");
    ok("nothing drawn before the deal", (await p.locator("[data-stage]").getAttribute("data-stage")) === "deck");
    await toCards(p);
    ok("78 cards with 78 names", await p.evaluate(() => new Set([...document.querySelectorAll("[data-card]")].map(b => b.getAttribute("aria-label"))).size === 78));
    const lost = await reach(p, 24);
    ok(`every card can be clicked ${lost.join(", ")}`, !lost.length);
    const pickAt = async name => {
      const at = await p.evaluate(n => { const b = document.querySelector(`[data-card][aria-label="${n}"]`), r = b.getBoundingClientRect(); for (let y = r.top + 6; y < r.bottom; y += 6) for (let x = r.left + 4; x < r.right; x += 4) if ([-6, 0, 6].every(d => document.elementFromPoint(x + d, y)?.closest("[data-card]") === b)) return [x, y]; }, name);
      await p.mouse.click(...at); await p.waitForTimeout(900);
    };
    for (const n of ["The Tower", "Queen of Cups", "King of Pentacles"]) { await pickAt(n); ok(`${n} is drawn on click`, (await drawn(p)) === n); }
    ok("only the drawn card leaves the fan", await p.evaluate(() => [...document.querySelectorAll("[data-card][data-out]")].map(b => b.ariaLabel).join() === "King of Pentacles"));
    await p.mouse.move(720, 20); await p.waitForTimeout(300); await shot(p, "picked-1440");
    await p.keyboard.press("ArrowLeft"); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    ok("arrow keys and Enter draw the next card", (await drawn(p)) === "Queen of Pentacles");
    const b = p.getByRole("button", { name: "Draw a card" });
    for (let i = 0; i < 3; i++) { const was = await drawn(p); await b.click(); await p.waitForTimeout(120); ok("Draw a card changes the card", (await drawn(p)) !== was); }
    await p.waitForTimeout(1300);
    ok("quick draws leave nothing behind", await p.evaluate(() => document.querySelectorAll("[data-card][data-out]").length === 1 && !document.querySelector("img[class*=ghost]")));
    await loaded(p);
    const bad = await shapes(p);
    ok(`every image keeps its proportions and is not enlarged ${bad.join(", ")}`, !bad.length);
    await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#messtar$/); await p.waitForTimeout(900);
    const top = await p.evaluate(() => document.getElementById("messtar").getBoundingClientRect().top);
    ok(`All work returns to the Messtar window (top ${Math.round(top)})`, top > 0 && top < 500);
  },
  phone: async () => {
    const p = await open(PHONE);
    const c = await p.context().newCDPSession(p);
    const touch = async (from, to, steps = 10) => {
      const pt = i => [{ x: from[0] + (to[0] - from[0]) * i / steps, y: from[1] + (to[1] - from[1]) * i / steps }];
      await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(0) });
      for (let i = 1; i <= steps; i++) { await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(i) }); await p.waitForTimeout(16); }
    };
    const lift = () => c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(3000);
    const a = await angle(p); await touch([90, 200], [300, 190]); const b = await angle(p); await lift();
    ok(`a finger turns the sky (${(b - a).toFixed(1)} degrees)`, b - a > 15);
    await touch([200, 500], [200, 250]); await lift(); await p.waitForTimeout(500);
    ok("the page still scrolls when a finger moves up over the sky", (await p.evaluate(() => scrollY)) > 60);
    await toCards(p);
    const lost = await reach(p, 24);
    ok(`every card can be tapped ${lost.join(", ")}`, !lost.length);
    const mid = n => p.evaluate(n => { const r = document.querySelector(`[data-card="${n}"]`).getBoundingClientRect(); return [r.left + r.width * .35, r.top + r.height * .3]; }, n);
    await p.touchscreen.tap(...await mid(30)); await p.waitForTimeout(900);
    ok("a tap draws a card", (await drawn(p)) === "Nine of Wands");
    await touch(await mid(66), await mid(70), 14); await p.waitForTimeout(250);
    ok("sliding lifts the card under the finger", (await p.evaluate(() => document.querySelector("[data-card][data-up]")?.dataset.card)) === "70");
    await shot(p, "slide-390");
    await lift(); await p.waitForTimeout(900);
    ok("letting go draws it", (await drawn(p)) === "Seven of Pentacles");
    await p.getByRole("button", { name: "Draw a card" }).tap(); await p.waitForTimeout(1200);
    ok("the button draws", (await drawn(p)) !== "Seven of Pentacles");
    const fits = await p.evaluate(() => { const t = document.querySelector("#cards [aria-live]"); return [...document.querySelectorAll("[data-card]")].reduce((n, b) => { t.textContent = b.ariaLabel; return Math.max(n, t.scrollWidth - t.clientWidth, t.getBoundingClientRect().right - innerWidth); }, -99); });
    ok(`every card name fits (${fits})`, fits <= 0);
    await loaded(p);
    const bad = await shapes(p);
    ok(`every image keeps its proportions and is not enlarged ${bad.join(", ")}`, !bad.length);
  },
  widths: async () => {
    const sizes = [[390, 844], [360, 640], [320, 568], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1920, 1080], [2560, 1080]];
    const one = async ([width, height]) => {
      const p = await open({ viewport: { width, height }, reducedMotion: "reduce" });
      const m = await p.evaluate(() => {
        const box = e => e.getBoundingClientRect(), r = document.createRange(), h = document.querySelector("#hero h1"); r.selectNodeContents(h);
        const a = document.querySelector("#hero a"), t = box(r);
        return { over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll("main a, main button:not([data-card])")].filter(e => box(e).height < 44).length, title: t.left >= 0 && t.right <= innerWidth, cta: box(a).bottom - innerHeight, hero: box(document.querySelector("#hero")).bottom - box(document.querySelector("#hero > p")).bottom };
      });
      ok(`${width}x${height}: no sideways scroll (${m.over}), name on screen, targets`, m.over <= 0 && m.title && !m.small);
      ok(`${width}x${height}: Open Messtar is on the first screen (${Math.round(m.cta)})`, m.cta <= 0);
      await shot(p, `top-${width}`);
      await p.close();
    };
    for (const s of sizes) await one(s);
  },
  still: async () => {
    for (const [name, opts] of [["1440", { viewport: { width: 1440, height: 900 } }], ["390", PHONE]]) {
      const p = await open({ ...opts, reducedMotion: "reduce" });
      ok(`${name}: reduced motion turns transitions and animations off`, await p.evaluate(() => [...document.querySelectorAll("main *")].every(e => { const c = getComputedStyle(e); return c.animationName === "none" && c.transitionDuration.split(",").every(t => parseFloat(t) === 0); })));
      const a = await angle(p); await p.waitForTimeout(700);
      ok(`${name}: the sky stays still`, (await angle(p)) === a);
      await toCards(p);
      await p.getByRole("button", { name: "Draw a card" }).click(); await p.waitForTimeout(200);
      ok(`${name}: drawing works without motion`, await p.evaluate(() => document.querySelectorAll("[data-card][data-out]").length === 1));
      await shot(p, `still-${name}`);
      await p.close();
    }
  },
  /** Turns the sky once around and compares the pixels behind the name, the line and the link with and without the artwork. */
  clear: async () => {
    const pad = await browser.newPage();
    const differ = (a, b) => pad.evaluate(async ([a, b]) => {
      const px = async s => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
      const [x, y] = await Promise.all([px(a), px(b)]);
      let n = 0;
      for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 60) n++;
      return n;
    }, [a, b]);
    await Promise.all([["1440", { width: 1440, height: 900 }], ["390", { width: 390, height: 844 }], ["844", { width: 844, height: 390 }]].map(async ([name, viewport]) => {
      const p = await open({ viewport, reducedMotion: "reduce" });
      const clip = await p.evaluate(() => { const b = [...document.querySelectorAll("#hero h1, #hero h1 ~ p, #hero h1 ~ a")].map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = (e.tagName === "A" ? e : r).getBoundingClientRect(), k = e.tagName === "H1" ? b.height * .16 : 0; return { x: b.x, y: b.y + k, r: b.right, b: b.bottom - k }; }); return b.map(q => ({ x: q.x, y: q.y, width: q.r - q.x, height: q.b - q.y })); });
      const see = async () => { const all = []; for (const c of clip) all.push((await p.screenshot({ clip: c })).toString("base64")); return all; };
      await p.addStyleTag({ content: ".bare [class*=land],.bare [class*=body]{opacity:0!important}" });
      const bare = on => p.evaluate(on => document.querySelector("#hero").classList.toggle("bare", on), on);
      const covered = [];
      await p.getByRole("slider").focus();
      for (let i = 0; i < 24; i++) {
        const now = await see(); await bare(true); const clean = await see(); await bare(false);
        for (const k of now.keys()) { const n = await differ(now[k], clean[k]); if (n > 12) covered.push(`${i * 15} degrees, ${["name", "line", "link"][k]}, ${n}px`); }
        await p.keyboard.press("ArrowRight");
      }
      ok(`${name}: nothing touches the name, line or link in a full turn ${covered.join("; ")}`, !covered.length);
      await p.close();
    }));
  },
};
for (const k of part ? [part] : PARTS) await parts[k]();
await browser.close();
console.log(fails.length ? `${fails.length} failed` : "all ok");
process.exit(fails.length ? 1 : 0);

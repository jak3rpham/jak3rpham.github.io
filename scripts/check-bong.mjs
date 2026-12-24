// node scripts/check-bong.mjs   Bong Vespera: the walk, whole pictures, the typed name, clips, widths, reduced motion, first load, the home window
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.PREVIEW_URL || "http://localhost:4341";
const url = `${base}/bong-vespera`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const watch = p => p.on("pageerror", e => ok(`page error: ${e.message}`, false));

const at = (p, y) => p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y);
const walkTo = async (p, u) => { await p.evaluate(u => { const e = document.querySelector("#story"), h = e.firstElementChild.offsetHeight; scrollTo({ top: scrollY + e.getBoundingClientRect().top - 60 + u * (e.offsetHeight - h) / 5, behavior: "instant" }); }, u); await p.waitForTimeout(250); };

const layout = async sizes => {
  for (const [width, height] of sizes) {
    const p = await browser.newPage({ viewport: { width, height } });
    watch(p);
    await p.goto(url, { waitUntil: "load" });
    const r = await p.evaluate(async () => {
      await Promise.all([...document.querySelectorAll("main img")].map(i => { i.loading = "eager"; return i.decode().catch(() => {}); }));
      const all = [...document.querySelectorAll("main img, main video")].filter(e => !e.closest("[aria-hidden=true]"));
      const off = all.filter(e => {
        const w = e.offsetWidth, h = e.offsetHeight, n = e.tagName === "VIDEO" ? 720 / 960 : e.naturalWidth / e.naturalHeight;
        return Math.abs(w / h / n - 1) > .012 && getComputedStyle(e).objectFit !== "cover";
      }).map(e => (e.currentSrc || e.src).split("/").pop());
      const cut = [...document.querySelectorAll("#logo img, #motion video")].filter(e => { const b = e.getBoundingClientRect(), f = e.parentElement.getBoundingClientRect(); return b.bottom > f.bottom + 1 || b.right > f.right + 1; }).length;
      const out = [...document.querySelectorAll("main h2, main h3, main p, main button, main input, main label, main small, main figcaption")].filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + 1; }).map(e => e.innerText);
      const [name, nav] = document.querySelector("header").querySelectorAll(":scope > a, :scope > nav");
      return { off, cut, out, over: document.documentElement.scrollWidth - innerWidth, gap: Math.round(nav.getBoundingClientRect().left - name.getBoundingClientRect().right) };
    });
    ok(`${width}px proportions ${JSON.stringify(r.off)}, cut ${r.cut}, text outside ${JSON.stringify(r.out)}, overflow ${r.over}, bar gap ${r.gap}`, !r.off.length && !r.cut && !r.out.length && r.over <= 0 && r.gap >= 6);
    const form = await p.evaluate(() => { const f = document.querySelector("#names form").getBoundingClientRect(), n = document.querySelector("#names output").getBoundingClientRect(); return n.top - f.bottom; });
    ok(`${width}px name sits below the form (${Math.round(form)})`, form > -12);
    await p.close();
  }
};
const walk = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p);
  await p.goto(url, { waitUntil: "load" });
  const seen = () => p.evaluate(() => [...document.querySelectorAll("#story [data-part^=say]")].filter(e => +e.style.opacity > .9).map(e => e.querySelector("h2,h3").innerText).join());
  const got = [];
  for (const u of [.1, 1, 2.4, 4.2]) { await walkTo(p, u); await p.waitForTimeout(500); got.push(await seen()); }
  ok(`the walk shows each scene in turn: ${got}`, got.join() === "The story,The Gate at Dawn,The Wanderer Enters,Path of Guardians");
  let last = "", still = 0;
  for (let u = 0; u <= 5; u += .1) { await walkTo(p, u); const now = await p.evaluate(() => [...document.querySelectorAll("#story [data-part]")].map(e => e.style.transform + e.style.opacity).join()); still += now === last; last = now; }
  ok(`every step of the walk moves something (${still} still)`, !still);
  await at(p, 0); await walkTo(p, 0);
  await p.evaluate(() => document.querySelector("#story button").focus()); await p.waitForTimeout(500);
  ok("keyboard focus brings its scene into view", await p.evaluate(() => +document.activeElement.closest("[data-part]").style.opacity > .9));
  await walkTo(p, 0);
  const frames = await p.evaluate(() => new Promise(done => { const t = []; let l = performance.now(), n = 0; const step = now => { t.push(now - l); l = now; scrollBy({ top: 28, behavior: "instant" }); if (++n < 130) requestAnimationFrame(step); else done(t.slice(5).sort((a, b) => a - b)); }; requestAnimationFrame(step); }));
  ok(`walk frames: median ${frames[62].toFixed(1)} ms, 95th ${frames[118].toFixed(1)} ms`, frames[118] < 50);
  await p.close();
};
const pictures = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p);
  await p.goto(url, { waitUntil: "load" });
  const buttons = p.locator("main button", { hasText: "See the whole" }), n = await buttons.count(), bad = [];
  for (let i = 0; i < n; i++) {
    await buttons.nth(i).focus(); await p.waitForTimeout(400); await p.keyboard.press("Enter");
    const r = await p.evaluate(async () => { const m = document.querySelector("dialog[open] img"); if (!m) return null; await m.decode(); const b = m.getBoundingClientRect(); return { fit: b.top >= 0 && b.bottom <= innerHeight && b.right <= innerWidth, ratio: Math.abs(b.width / b.height / (2 / 3) - 1) < .01, alt: m.alt.length > 20 }; });
    await p.keyboard.press("Escape");
    if (!r || !r.fit || !r.ratio || !r.alt || await p.locator("dialog[open]").count()) bad.push(i);
  }
  ok(`${n} pictures open whole with the keyboard and close with Escape`, n === 6 && !bad.length);
  await p.close();
};
const names = async () => {
  for (const [touch, width] of [[false, 1440], [true, 390]]) {
    const c = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: touch, isMobile: touch });
    const p = await c.newPage(); watch(p);
    const sent = [];
    await p.goto(url, { waitUntil: "load" });
    await p.locator("#valley-name").scrollIntoViewIfNeeded(); await p.waitForLoadState("networkidle");
    p.on("request", r => { if (!/\.(webp|mp4|woff2|js|css|txt)(\?|$)/.test(r.url()) || r.url().includes("Ng")) sent.push(r.url()); });
    await p.locator("#valley-name").fill("Ngọc Thanh");
    if (touch) await p.getByRole("button", { name: "Whisper it" }).tap(); else await p.keyboard.press("Enter");
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const o = document.querySelector("#names output"), b = o.getBoundingClientRect(), s = [...o.lastElementChild.children]; return { said: o.innerText, echoes: [...document.querySelectorAll("#names [aria-hidden] > span")].filter(e => e.textContent === "Ngọc Thanh").length, inView: b.top >= 0 && b.bottom <= innerHeight, fits: s[0].getBoundingClientRect().left >= 0 && s.at(-1).getBoundingClientRect().right <= innerWidth, kept: JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]).includes("Thanh") }; });
    ok(`${width}px a name shows in the valley ${JSON.stringify(r)}, sent ${sent.length}`, r.said.includes("Ngọc Thanh") && r.echoes === 7 && r.inView && r.fits && !r.kept && !sent.length);
    await c.close();
  }
};
const light = async () => {
  for (const [width, limit] of [[1440, 1500], [390, 900]]) {
    const p = await browser.newPage({ viewport: { width, height: 844 } }); let kb = 0; const jobs = [];
    p.on("response", r => jobs.push(r.body().then(b => { if (/\.(webp|png|jpe?g|mp4|woff2)$/.test(r.url())) kb += b.length / 1024; }, () => {})));
    await p.goto(url, { waitUntil: "networkidle" }); await Promise.all(jobs);
    ok(`${width}px first load: ${Math.round(kb)} KB of pictures and fonts`, kb < limit);
    await p.close();
  }
};
const clips = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p);
  await p.goto(url, { waitUntil: "load" });
  ok("clips wait until they are in view", await p.evaluate(() => [...document.querySelectorAll("video")].every(v => v.paused)));
  await p.locator("#motion figure").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const playing = () => p.evaluate(() => [...document.querySelectorAll("video")].map(v => !v.paused).join());
  ok("both clips play in view", await playing() === "true,true");
  await p.getByRole("button", { name: "Pause: Frames 3 and 5" }).click();
  ok("Pause stops only its own clip", await playing() === "false,true");
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(500);
  ok("clips stop off screen", await playing() === "false,false");
  await p.locator("#motion figure").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  ok("a paused clip stays paused", await playing() === "false,true");
  await p.close();
};
const reduced = async () => {
  const c = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const p = await c.newPage(); watch(p);
  await p.goto(url, { waitUntil: "load" });
  for (let y = 0; y < 15000; y += 800) { await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(40); }
  ok("reduced motion: nothing plays", await p.evaluate(() => [...document.querySelectorAll("video")].every(v => v.paused) && !document.getAnimations().some(a => a.playState === "running")));
  ok("reduced motion: all scenes are laid out", await p.evaluate(() => { const s = [...document.querySelectorAll("#story [data-scene]")].map(e => e.getBoundingClientRect()).sort((a, b) => a.top - b.top); return s.length === 3 && s.every((b, i) => b.height > 500 && (!i || b.top >= s[i - 1].bottom - 1)); }));
  await p.locator("#motion figure").first().scrollIntoViewIfNeeded();
  await p.getByRole("button", { name: "Play: Frames 3 and 5" }).click(); await p.waitForTimeout(500);
  ok("reduced motion: Play still works", await p.evaluate(() => !document.querySelector("video").paused));
  await c.close();
};
const door = async () => {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    watch(p);
    await p.addInitScript(() => addEventListener("pagereveal", e => {
      window.door = false;
      e.viewTransition?.ready.then(() => {
        const parts = document.getAnimations().map(a => a.effect.pseudoElement || "");
        window.door = ["old", "new"].every(k => parts.includes(`::view-transition-${k}(door-bong)`));
      }, () => {});
    }));
    await p.goto(`${base}/`, { waitUntil: "load" }); await p.waitForTimeout(300);
    await p.locator("a#bong").click(); await p.waitForURL(/bong-vespera/); await p.waitForTimeout(800);
    const go = await p.evaluate(() => window.door);
    await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#bong$/); await p.waitForTimeout(800);
    ok(`${width}px home window opens into the poster (${go}) and back`, go && await p.evaluate(() => window.door));
    await p.close();
  }
};
await Promise.all([layout([[1920, 1080], [1440, 900], [1024, 768]]), layout([[768, 1024], [390, 844], [320, 700]]), clips(), names()]);
await Promise.all([pictures(), reduced(), light()]);
await walk();
await door();
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }

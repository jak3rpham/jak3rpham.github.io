// node scripts/check-bong.mjs   Bong Vespera: whole images, clips, bar, contrast, reduced motion, the home window
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.PREVIEW_URL || "http://localhost:4341";
const url = `${base}/bong-vespera`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const watch = p => p.on("pageerror", e => ok(`page error: ${e.message}`, false));

const layout = async () => {
  for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 700]]) {
    const p = await browser.newPage({ viewport: { width, height } });
    watch(p);
    await p.goto(url, { waitUntil: "load" });
    const r = await p.evaluate(async () => {
      for (const i of document.querySelectorAll("main img")) { i.loading = "eager"; await i.decode().catch(() => {}); }
      const off = [...document.querySelectorAll("main img, main video")].filter(e => {
        const b = e.getBoundingClientRect(), f = e.parentElement.getBoundingClientRect();
        const n = e.tagName === "VIDEO" ? 720 / 960 : e.naturalWidth / e.naturalHeight;
        return Math.abs(b.width / b.height / n - 1) > .01 || b.bottom > f.bottom + 1 || b.right > f.right + 1;
      }).map(e => e.src.split("/").pop());
      const [name, nav] = document.querySelector("header").querySelectorAll(":scope > a, :scope > nav");
      const words = [...document.querySelectorAll("main section")].map(e => e.innerText).join(" ").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu).length;
      return { off, over: document.documentElement.scrollWidth - innerWidth, gap: Math.round(nav.getBoundingClientRect().left - name.getBoundingClientRect().right), words };
    });
    ok(`${width}px images whole ${JSON.stringify(r.off)}, overflow ${r.over}, bar gap ${r.gap}, ${r.words} words`, !r.off.length && r.over <= 0 && r.gap >= 6);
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
  for (let y = 0; y < 7000; y += 700) { await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(80); }
  ok("reduced motion: nothing plays", await p.evaluate(() => [...document.querySelectorAll("video")].every(v => v.paused) && !document.getAnimations().some(a => a.playState === "running")));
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
await Promise.all([layout(), clips()]);
await reduced();
await door();
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }

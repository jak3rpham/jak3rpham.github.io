// node scripts/check-video.mjs [outDir]   /video: picking films, player ratio, still ratios, phone scroll position, reduced motion
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/video";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4342";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const strip = (p, id) => p.locator(`[data-clip="${id}"]`);
const screen = p => p.locator("main iframe, main video").first();
const ratio = async l => { const b = await l.boundingBox(); return b.width / b.height; };

const open = async (width, height, extra = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...extra });
  p.on("pageerror", e => ok(`${width} page error: ${e.message}`, false));
  await p.goto(`${base}/video`, { waitUntil: "load" });
  await p.waitForTimeout(700);
  return p;
};

const p = await open(1440, 900);
ok("38 strips, reel included", await p.locator("[data-clip]").count() === 38);
ok("one h1, five h2 in the list", await p.locator("main h1").count() === 1 && await p.locator("main h2").count() === 5);
await p.getByRole("button", { name: "Watch the reel" }).click();
await p.waitForTimeout(2500);
const v = await p.locator("main video").evaluate(e => ({ t: e.currentTime, muted: e.muted, vol: e.volume, paused: e.paused }));
ok(`the reel plays with sound (${v.t.toFixed(1)}s)`, v.t > .5 && !v.muted && v.vol > 0 && !v.paused);
ok("AV1 or its H.264 fallback", /tatsuki-reel-2026/.test(await p.locator("main video").evaluate(e => e.currentSrc)));
await strip(p, "Nr8vCC5JWCQ").click();
await p.waitForTimeout(700);
ok("picking a film stops the reel", await p.locator("main video").count() === 0);
ok("and loads that film with sound", /Nr8vCC5JWCQ\?autoplay=1(?!.*mute)/.test(await screen(p).getAttribute("src")));
ok("the strip is marked", await strip(p, "Nr8vCC5JWCQ").getAttribute("aria-pressed") === "true" && await p.locator("[aria-pressed=true]").count() === 1);
ok("16:9 screen", Math.abs(await ratio(screen(p)) - 16 / 9) < .01);
await p.waitForTimeout(6000);
const yt = p.frames().find(f => f.url().includes("youtube.com/embed"));
const y = await yt?.evaluate(() => { const e = document.querySelector("video"); return e && { t: e.currentTime, muted: e.muted, paused: e.paused }; });
ok(`YouTube plays on the first click, with sound (${JSON.stringify(y)})`, y && !y.paused && !y.muted);
await p.screenshot({ path: `${out}/playing-1440.png` });
await strip(p, "YQxly3RNvck").click();
await p.waitForTimeout(3500);
ok("9:16 screen for a short", Math.abs(await ratio(screen(p)) - 9 / 16) < .01);
const b = await screen(p).boundingBox();
ok(`the short fits the window (${Math.round(b.width)}x${Math.round(b.height)})`, b.y >= 60 && b.y + b.height <= 900);
await p.screenshot({ path: `${out}/short-1440.png` });
await strip(p, "aru").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
ok("keyboard pick works and links to the Aru page", await p.getByRole("link", { name: "See how it was made" }).getAttribute("href") === "/aru-otoko");
const stills = await p.evaluate(async () => {
  const imgs = [...document.querySelectorAll("[data-clip] img")];
  imgs.forEach(i => { i.loading = "eager"; });
  await Promise.all(imgs.map(i => i.decode().catch(() => {})));
  return imgs.map(i => { const r = i.getBoundingClientRect(); return { src: i.src, off: Math.abs(r.width / r.height / (i.naturalWidth / i.naturalHeight) - 1) }; });
});
ok(`${stills.length} stills whole and in proportion (worst ${(Math.max(...stills.map(s => s.off)) * 100).toFixed(1)}%)`, stills.length === 108 && stills.every(s => s.off < .02));
await p.close();

for (const [w, h] of [[1920, 1080], [1024, 700], [390, 844], [320, 640]]) {
  const m = await open(w, h, { hasTouch: w < 500 });
  ok(`${w} no sideways scroll`, await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await m.screenshot({ path: `${out}/start-${w}.png` });
  if (w === 1920 || w === 390) {
    for (const id of ["U9bid1AHQaU", "4CKrgy6ArwE"]) {
      await strip(m, id).evaluate(e => e.scrollIntoView({ block: "end", behavior: "instant" }));
      await m.waitForTimeout(500);
      const y0 = (await strip(m, id).boundingBox()).y;
      await strip(m, id).click({ position: { x: 20, y: 60 } });
      await m.waitForTimeout(3000);
      const y1 = (await strip(m, id).boundingBox()).y, s = await screen(m).boundingBox();
      ok(`${w} ${id}: list stays put (${Math.round(y1 - y0)}px), screen in view`, Math.abs(y1 - y0) < 2 && s.y >= 59 && s.y + s.height <= h);
      await m.screenshot({ path: `${out}/pick-${w}-${id}.png` });
    }
  }
  await m.close();
}
const r = await open(1440, 900, { reducedMotion: "reduce" });
await strip(r, "0HXLuL7nbKc").click(); await r.waitForTimeout(60);
ok("reduced motion: no blinds", await r.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length) === 0);
await browser.close();

const strict = await chromium.launch({ channel: "chrome", headless: true, args: ["--autoplay-policy=user-gesture-required"] });
const q = await strict.newPage({ viewport: { width: 390, height: 844 } });
await q.route("**/*.av1.mp4", route => route.fulfill({ status: 200, contentType: "video/mp4", body: "broken" }));
await q.goto(`${base}/video`, { waitUntil: "load" });
await q.getByRole("button", { name: "Watch the reel" }).click();
await q.waitForTimeout(2500);
ok("a broken AV1 file falls back to H.264", /reel-2026\.mp4$/.test(await q.locator("main video").evaluate(e => e.currentSrc)));
await q.unroute("**/*.av1.mp4");
await q.reload({ waitUntil: "load" });
await q.getByRole("button", { name: "Watch the reel" }).click();
await q.waitForTimeout(2500);
ok("the reel starts under a strict autoplay rule", await q.locator("main video").evaluate(e => !e.paused && !e.muted && e.currentTime > .3));
await strict.close();
console.log(fails.length ? `${fails.length} failed` : "all good");
process.exit(fails.length ? 1 : 0);

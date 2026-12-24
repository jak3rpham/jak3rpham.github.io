// node scripts/check-keypals.mjs [desktop|rooms|phone|widths|still] [outDir]   Keypals page. No part named: runs all, one after the other.
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const PARTS = ["desktop", "rooms", "phone", "widths", "still"];
const part = PARTS.includes(process.argv[2]) ? process.argv[2] : null;
const out = process.argv[part ? 3 : 2] || "artifacts/keypals";
const base = process.env.PREVIEW_URL || "http://localhost:4353";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ROOMS = ["living", "hall", "desk", "play", "work", "study", "tv", "bed"];
const open = async opts => {
  const p = await browser.newPage(opts);
  p.sounds = []; p.media = [];
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  p.on("console", m => { if (m.type() === "error") ok(`console: ${m.text().slice(0, 160)}`, false); });
  p.on("request", r => { const u = r.url(); if (u.includes("/audio/")) p.sounds.push(u.split("/").pop()); if (/\/(images|videos)\//.test(u)) p.media.push(u.split("/").pop()); });
  await p.addInitScript(() => {
    window.plays = 0; const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.plays++; return start.apply(this, a); };
  });
  await p.goto(`${base}/keypals.html`, { waitUntil: "load" });
  await p.waitForSelector("[data-cat][data-ready]", { timeout: 9000 });
  return p;
};
const enter = async (p, id) => {
  await p.evaluate(i => { const r = document.querySelector(`[data-stage=${i}]`).getBoundingClientRect(); scrollTo({ top: r.top + scrollY - 60, behavior: "instant" }); }, id);
  await p.waitForFunction(i => document.querySelector("[data-cat]").dataset.room === i, id, { timeout: 5000 });
  await p.waitForTimeout(1300);
};
const shot = (p, name) => p.screenshot({ path: `${out}/${name}.png` });
const until = (p, f, arg) => p.waitForFunction(f, arg, { timeout: 5000 }).then(() => true, () => false);
const cat = p => p.evaluate(() => { const b = document.querySelector("[data-cat] button").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; });
const drawing = p => p.evaluate(() => document.querySelector("[data-cat] canvas").toDataURL("image/webp", .4));
const plays = p => p.evaluate(() => window.plays);
const sounded = async (p, name, act) => { const n = await plays(p); await act(); ok(`${name} makes a sound`, await until(p, v => window.plays > v, n)); };
const facts = ["A 3D cat that lives on your desktop and plays a sound for every key you press.", "Press a key. Get a cat.", "Change the board, change the sound.", "Every keycap and switch part changes what you hear.", "Four rooms, six pieces of furniture, one cat.", "Built and launched in December 2026.", "Made in Blender by script, with 17 coats and 30 animations.", "An audio engine in Rust, with four background loops.", "The core app is free. The full version is a one-time purchase.", "Two more cats, outside the window.", "The launch film", "It hears your keys. It never reads your words.", "Works offline. No account."];

const parts = {
  desktop: async () => {
    const p = await open(DESK);
    ok("no sound is requested before a press", p.sounds.length === 0);
    ok("later rooms wait to load", !p.media.some(f => /^(tv|bed|study)/.test(f) || /\.(mp4|webm)$/.test(f)));
    const text = await p.evaluate(() => document.querySelector("main").textContent);
    for (const f of facts) ok(`says: ${f}`, text.includes(f));
    ok("no long dashes", !/[\u2013\u2014]/.test(await p.evaluate(() => document.body.innerText + document.title)));
    ok("one h1, no duplicate ids", await p.evaluate(() => { const i = [...document.querySelectorAll("[id]")].map(e => e.id); return document.querySelectorAll("h1").length === 1 && new Set(i).size === i.length; }));
    const link = p.getByRole("link", { name: "Visit keypals.app" });
    ok("app link", await link.getAttribute("href") === "https://keypals.app/en/" && await link.getAttribute("target") === "_blank");
    const x0 = (await cat(p)).x;
    let down = false;
    await sounded(p, "typing K", async () => { await p.keyboard.press("k"); down = await p.evaluate(() => document.querySelector("#living button[aria-label=K]").dataset.down === "true"); });
    ok("typing K presses K", down);
    await p.waitForTimeout(1000); ok("the cat hops to K", (await cat(p)).x < x0 - 300);
    await sounded(p, "clicking S", () => p.getByRole("button", { name: "S", exact: true }).click());
    await p.waitForTimeout(1000); ok("the cat hops to S", (await cat(p)).x > 1100);
    await sounded(p, "a letter that is not in the name", () => p.keyboard.press("q"));
    await p.mouse.move(60, 300); await p.waitForTimeout(500); const l = await drawing(p); await p.mouse.move(700, 120); await p.waitForTimeout(500);
    ok("the cat looks at the pointer", l !== await drawing(p));
    await sounded(p, "petting the cat", () => p.getByRole("button", { name: "Pet the cat" }).click());
    await shot(p, "desktop-living");
    await enter(p, "hall");
    const coat = () => p.evaluate(() => document.querySelector("[data-cat]").dataset.coat);
    await sounded(p, "a key in the hall", () => p.keyboard.press("m"));
    ok("a key changes the coat", await until(p, () => document.querySelector("[data-cat]").dataset.coat === "den"));
    await p.getByRole("button", { name: "Siamese coat" }).click();
    ok("a portrait changes the coat", await until(p, () => document.querySelector("[data-cat]").dataset.coat === "xiem"));
    ok("the coat is announced", (await p.locator("#hall [aria-live]").textContent()) === "Siamese coat");
    await shot(p, "desktop-hall");
    await enter(p, "desk");
    ok("the coat stays on in the next room", await coat() === "xiem");
    await sounded(p, "a key at the desk", () => p.keyboard.press("j"));
    ok("the typed key goes down", await p.evaluate(() => !!document.querySelector("#desk [data-key=KeyJ][data-down]")));
    for (const [name, file] of [["Thock", "thock"], ["Rain", "rain"], ["8-bit", "bit8"]]) {
      await p.locator("#desk").getByRole("button", { name }).click();
      ok(`${name} board loads its own sound`, await until(p, () => true) && await p.waitForTimeout(400).then(() => p.sounds.some(s => s.startsWith(file))));
    }
    const board = await p.locator("[data-board]").boundingBox();
    await p.mouse.click(board.x + board.width * .5, board.y + board.height * .78);
    ok("clicking the board presses the key under the pointer", await p.evaluate(() => !!document.querySelector("#desk [data-key=Space]")));
    await shot(p, "desktop-desk");
    await p.close();
  },
  rooms: async () => {
    const p = await open(DESK);
    await enter(p, "play");
    const b = await p.locator("[data-stage=play]").boundingBox(), at = (x, y) => p.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 8 });
    await at(.85, .8); await p.waitForTimeout(1700); const right = (await cat(p)).x;
    await at(.3, .8); await p.waitForTimeout(2200); const left = (await cat(p)).x;
    ok(`the cat runs after the feather (${Math.round(right)} to ${Math.round(left)})`, left < right - 300);
    const low = (await cat(p)).y; await at(.85, .2); let high = low;
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(200); high = Math.min(high, (await cat(p)).y); if (i % 4 === 3) await at(.85 + (i % 8 ? .005 : 0), .2); }
    ok(`it climbs to the shelf (${Math.round(low)} to ${Math.round(high)})`, high < low - 250);
    await shot(p, "desktop-play");
    const feather = p.getByRole("button", { name: /Feather toy/ }), f0 = (await feather.boundingBox()).x;
    await feather.focus(); for (let i = 0; i < 4; i++) await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(700);
    ok("arrow keys move the feather", (await feather.boundingBox()).x < f0 - 150);
    for (const [name, file] of [["Nordic", "play-nordic"], ["Pastel", "play-pastel"], ["Rainy", "play-lofi"]]) {
      await p.getByRole("button", { name, exact: true }).click(); await p.waitForTimeout(600);
      ok(`${name} room shows`, await p.evaluate(f => { const i = document.querySelector("#play [data-on=true] img"); return i.currentSrc.includes(f) && i.complete && i.naturalWidth > 0; }, file));
    }
    await shot(p, "desktop-play-rainy");
    await enter(p, "work");
    const wipe = p.getByRole("slider"), clip = () => p.evaluate(() => getComputedStyle(document.querySelector("#work img[alt*=fur]")).clipPath);
    const c0 = await clip(); await wipe.focus(); for (let i = 0; i < 8; i++) await p.keyboard.press("ArrowRight");
    ok("arrow keys move the wipe", c0 !== await clip());
    const e = await wipe.boundingBox(); await p.mouse.click(e.x + e.width * .2, e.y + e.height / 2);
    ok("clicking moves the wipe", Math.abs(Number(await wipe.inputValue()) - 20) < 6);
    await enter(p, "study");
    await p.evaluate(() => document.activeElement.blur());
    const note = p.getByRole("textbox", { name: "Type a note" });
    await sounded(p, "typing without focus", () => p.keyboard.press("h")); ok("the letter lands on the note", await note.inputValue() === "h");
    await note.click(); await note.press("End"); await sounded(p, "typing in the note", () => p.keyboard.type("ello"));
    ok("the note keeps the text", await note.inputValue() === "hello");
    ok("the typing cat moves its paws", await p.evaluate(() => ["1", "2"].includes(document.querySelector("#study button span").style.getPropertyValue("--paw"))));
    await p.getByRole("button", { name: /something else to wear/ }).click();
    ok("the typing cat changes outfit", await p.evaluate(() => document.querySelector("#study button span").style.getPropertyValue("--look")) === "1");
    const pixel = p.getByRole("button", { name: "Pet the pixel cat" }), at0 = await pixel.boundingBox(); let moved = false;
    for (let i = 0; i < 30 && !moved; i++) { await p.waitForTimeout(200); const q = await pixel.boundingBox(); moved = Math.abs(q.x - at0.x) > 8; }
    ok("the pixel cat walks", moved);
    await sounded(p, "petting the pixel cat", () => pixel.evaluate(b => b.click()));
    await shot(p, "desktop-study");
    await enter(p, "tv");
    const film = p.locator("video"); ok("the film waits for a press", await film.evaluate(v => v.paused && v.preload === "none" && v.controls));
    await film.evaluate(v => { v.muted = true; return v.play(); });
    ok("the film plays", await until(p, () => document.querySelector("video").currentTime > .3)); await shot(p, "desktop-tv");
    ok("the film runs 42 seconds", Math.round(await film.evaluate(v => v.duration)) === 42);
    await enter(p, "bed"); ok("the film stops when it leaves the screen", await film.evaluate(v => v.paused));
    const s0 = await drawing(p); await sounded(p, "a key in the bedroom", () => p.keyboard.press("a")); await p.waitForTimeout(150);
    ok("the sleeping cat stirs", s0 !== await drawing(p)); await shot(p, "desktop-bed");
    await p.close();
  },
  phone: async () => {
    const p = await open(PHONE);
    ok("the phone gets the small cat", p.media.some(f => f === "cat-cam-sit-s.webp") && !p.media.includes("cat-cam-sit.webp"));
    await sounded(p, "tapping P", () => p.getByRole("button", { name: "P", exact: true }).tap());
    await p.waitForTimeout(800);
    for (const id of ROOMS) {
      await enter(p, id);
      const c = await cat(p); ok(`${id}: the cat is on screen and whole`, c.x - c.w / 2 >= 0 && c.x + c.w / 2 <= 390);
      if (id === "study") { const t = p.getByRole("textbox"); await t.tap(); await sounded(p, "typing on the phone", () => p.keyboard.type("hi")); await p.evaluate(() => document.activeElement.blur()); }
      else await sounded(p, `${id}: tapping the cat`, () => p.locator("[data-cat] button").evaluate(b => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * .3); (e.closest("button") || e).click(); }));
      if (id === "hall") { await p.getByRole("button", { name: "Calico coat" }).tap(); ok("tapping a portrait changes the coat", await until(p, () => document.querySelector("[data-cat]").dataset.coat === "tamthe")); }
      if (id === "desk") { const b = await p.locator("[data-board]").boundingBox(); await sounded(p, "tapping the board", () => p.touchscreen.tap(b.x + b.width * .4, b.y + b.height * .5)); }
      if (id === "play") { const b = await p.locator("[data-stage=play]").boundingBox(); await p.touchscreen.tap(b.x + 330, b.y + 560); await p.waitForTimeout(1500); const x = (await cat(p)).x; await p.touchscreen.tap(b.x + 50, b.y + 560); await p.waitForTimeout(1700); ok("tapping the floor moves the feather and the cat", (await cat(p)).x < x - 60); }
      await p.waitForTimeout(500); await shot(p, `phone-${id}`);
    }
    await p.close();
  },
  widths: async () => {
    const p = await open(DESK);
    for (const width of [320, 390, 768, 821, 1024, 1440, 1920, 2560]) {
      await p.setViewportSize({ width, height: width < 800 ? 800 : Math.round(width * .6) }); await p.waitForTimeout(250);
      const r = await p.evaluate(async () => {
        const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, bad = [], lap = [];
        for (const i of document.querySelectorAll("main img")) { i.loading = "eager"; if (i.offsetWidth) await i.decode().catch(() => {}); }
        for (const i of document.querySelectorAll("main img")) { if (!i.offsetWidth || getComputedStyle(i).objectFit !== "fill") continue; const a = i.offsetWidth / i.offsetHeight, n = i.naturalWidth / i.naturalHeight; if (Math.abs(a / n - 1) > .04) bad.push(`${i.currentSrc.split("/").pop()} ${(a / n).toFixed(2)}`); }
        for (const w of document.querySelectorAll("section > div > [class*=words], section [class*=playWords]")) {
          const st = w.closest("[data-stage]"), box = w.getBoundingClientRect(), sb = st.getBoundingClientRect();
          if (box.right > sb.right + 1 || box.bottom > sb.bottom) lap.push(`${st.dataset.stage} text leaves the room`);
          for (const o of st.querySelectorAll("[class*=frame],[class*=boards],[class*=board],[class*=easel],[class*=screen],video,[class*=cap]")) if (hit(box, o.getBoundingClientRect())) lap.push(`${st.dataset.stage} text over ${o.className || o.tagName}`);
        }
        return { over: document.documentElement.scrollWidth - innerWidth, bad, lap: [...new Set(lap)] };
      });
      ok(`${width}px: no sideways scroll, pictures keep shape, text is clear ${[...r.bad, ...r.lap].slice(0, 4).join("; ")}`, r.over <= 0 && !r.bad.length && !r.lap.length);
    }
    await p.close();
  },
  still: async () => {
    const c = await browser.newContext({ ...DESK, reducedMotion: "reduce" }), p = await c.newPage();
    p.on("pageerror", e => ok(`page error: ${e.message}`, false));
    await p.goto(`${base}/keypals.html`, { waitUntil: "load" }); await p.waitForSelector("[data-cat][data-ready]");
    for (const id of ROOMS) {
      await enter(p, id); const read = () => p.evaluate(() => document.querySelector("[data-cat]").style.transform + document.querySelector("[data-cat] canvas").toDataURL("image/webp", .3) + document.querySelector("#study button[aria-label*=pixel]").style.transform);
      const a = await read(); await p.waitForTimeout(700); ok(`${id}: still and complete`, a === await read() && !await p.evaluate(() => document.getAnimations().some(x => x.playState === "running")));
      await shot(p, `still-${id}`);
    }
    await enter(p, "hall"); await p.getByRole("button", { name: "White coat" }).click();
    ok("coats still change", await until(p, () => document.querySelector("[data-cat]").dataset.coat === "trang"));
    await c.close();
  },
};
for (const name of part ? [part] : PARTS) await parts[name]();
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }

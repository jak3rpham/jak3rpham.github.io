// node scripts/check-pilot.mjs [outDir]   homepage, Keypals and Aru Otoko: interactions, page-to-page links, narrow bar, reduced motion
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/pilot";
const base = process.env.PREVIEW_URL || "http://localhost:3311";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const watch = (p, n) => p.on("pageerror", e => ok(`${n} page error: ${e.message}`, false));

const desk = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p, "keypals");
  const audio = [];
  p.on("response", r => { if (r.url().includes("/audio/")) audio.push(r.status()); });
  await p.goto(`${base}/keypals.html`, { waitUntil: "load" });
  await p.waitForTimeout(600); await p.screenshot({ path: `${out}/keypals-start.png` });
  await p.keyboard.down("a"); await p.waitForTimeout(60);
  ok("typing A presses its cap", await p.evaluate(() => [...document.querySelectorAll("#hero button[data-down]")].map(b => b.textContent).join("")) === "A");
  await p.keyboard.up("a"); await p.waitForTimeout(900);
  ok(`key sounds load (${audio})`, audio.length === 3 && audio.every(s => s < 300));
  await p.waitForTimeout(5000); await p.screenshot({ path: `${out}/keypals-hero-end.png` });
  await p.evaluate(() => document.querySelector("#press").scrollIntoView({ behavior: "instant" }));
  await p.waitForTimeout(500);
  const coat = () => p.locator("#press [aria-live]").textContent();
  const a = await coat(); await p.keyboard.press("m");
  ok("typing on the mat changes the coat", a !== await coat());
  ok("the mat shows the typed letter", (await p.locator("#press kbd").textContent()) === "M");
  const photo = p.getByRole("button", { name: "Tuxedo coat" });
  await photo.click(); ok("picking a photo wears that coat", (await coat()) === "Tuxedo coat");
  const other = p.getByRole("button", { name: "Calico coat" }), b0 = await other.boundingBox();
  await p.mouse.move(b0.x + 40, b0.y + 40); await p.mouse.down(); await p.mouse.move(b0.x + 40, b0.y - 160, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(600); const b1 = await other.boundingBox();
  ok(`a photo can be dragged (${Math.round(b1.y - b0.y)}px) without being picked`, b1.y - b0.y < -150 && (await coat()) === "Tuxedo coat");
  await p.screenshot({ path: `${out}/keypals-mat.png` });
  const film = p.locator("#desktop video");
  await film.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
  ok("a loop plays in view", await film.evaluate(v => !v.paused));
  await film.click(); ok("clicking pauses it", await film.evaluate(v => v.paused));
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#keypals$/); await p.waitForTimeout(900);
  const top = await p.evaluate(() => document.getElementById("keypals").getBoundingClientRect().top);
  ok(`All work returns to the Keypals window (top ${Math.round(top)})`, top > 40 && top < 400);
  await p.close();
};
const home = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p, "home");
  await p.goto(`${base}/`, { waitUntil: "load" });
  for (const [name, id] of [["Films", null], ["About", "about"], ["Contact", "contact"], ["All work", "work"]]) {
    const href = await p.locator("header nav").getByRole("link", { name }).getAttribute("href");
    ok(`bar ${name} -> ${href}`, id ? await p.evaluate(i => !!document.getElementById(i), href.split("#")[1]) && href.endsWith(id) : href === "/video");
  }
  ok("no duplicate ids", await p.evaluate(() => { const i = [...document.querySelectorAll("[id]")].map(e => e.id); return new Set(i).size === i.length; }));
  await p.getByRole("button", { name: "Watch the reel" }).click();
  const box = p.locator("video[controls]");
  const shown = await box.waitFor({ timeout: 5000 }).then(() => true, () => false);
  await p.keyboard.press("Escape");
  ok("reel opens and Escape closes", shown && await box.waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false));
  await p.close();
};
const doors = async (id, link, url, n = 4) => {
  let go = 0, back = 0;
  for (let i = 0; i < n; i++) {
    const p = await browser.newPage({ viewport: { width: i % 2 ? 390 : 1440, height: 900 } });
    watch(p, "doors");
    await p.addInitScript(id => addEventListener("pagereveal", e => {
      window.door = false;
      e.viewTransition?.ready.then(() => {
        const parts = document.getAnimations().map(a => a.effect.pseudoElement || "");
        window.door = ["old", "new"].every(k => parts.includes(`::view-transition-${k}(door-${id})`));
      }, () => {});
    }), id);
    await p.goto(`${base}/`, { waitUntil: "load" }); await p.waitForTimeout(300);
    await p.getByRole("link", { name: link }).first().click(); await p.waitForURL(url); await p.waitForTimeout(700);
    go += await p.evaluate(() => +window.door);
    await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(new RegExp(`#${id}$`)); await p.waitForTimeout(700);
    back += await p.evaluate(() => +window.door);
    await p.close();
  }
  ok(`${id} window opens into its page ${go}/${n} and back ${back}/${n}`, go === n && back === n);
};
const narrow = async () => {
  const p = await browser.newPage();
  for (const route of ["", "keypals.html", "aru-otoko"]) for (const width of [320, 360, 390]) {
    await p.setViewportSize({ width, height: 800 });
    await p.goto(`${base}/${route}`, { waitUntil: "load" });
    const [gap, over] = await p.evaluate(() => { const [n, v] = document.querySelector("header").querySelectorAll(":scope > a, :scope > nav"); return [Math.round(v.getBoundingClientRect().left - n.getBoundingClientRect().right), document.documentElement.scrollWidth - innerWidth]; });
    ok(`${route || "home"} bar fits ${width}px (gap ${gap}, overflow ${over})`, gap >= 6 && over <= 0);
  }
  await p.close();
};
const aru = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p, "aru");
  await p.route(/youtube|instagram|ytimg/, r => r.abort());
  await p.goto(`${base}/aru-otoko`, { waitUntil: "load" });
  const film = p.locator('iframe[src*="youtube"]');
  for (const name of ["Play the film", "Play the vertical cut"]) {
    await p.getByRole("button", { name }).click();
    const shown = await film.waitFor({ state: "attached", timeout: 5000 }).then(() => true, () => false);
    await p.keyboard.press("Escape");
    ok(`${name}: opens and Escape closes`, shown && await film.waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false));
  }
  const pick = async (group, read) => {
    const buttons = p.getByRole("group", { name: group }).getByRole("button"), seen = new Set(), n = await buttons.count();
    for (let i = 0; i < n; i++) { await buttons.nth(i).click(); if (await buttons.nth(i).getAttribute("aria-pressed") === "true") seen.add(await read.innerText()); }
    ok(`${group}: ${n} panels, ${seen.size} different texts`, n === 11 && seen.size === 11);
  };
  await pick("Choose a shot", p.locator("#shots h3").first());
  await pick("The cuts, in order", p.locator("#pipeline [aria-live]"));
  await p.locator("#shots").getByRole("button", { name: "Play the raw clip" }).click();
  ok("raw clip loads in place", await p.locator("#shots iframe").count() === 1);
  const stage = await p.evaluate(() => { let e = document.querySelector("#walk canvas"); while (getComputedStyle(e).position !== "sticky") e = e.parentElement; const r = e.parentElement.getBoundingClientRect(); return { top: r.top + scrollY, run: r.height - innerHeight }; });
  const walkTo = async f => { await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), stage.top + f * stage.run); await p.waitForTimeout(600); };
  await walkTo(0); await p.waitForTimeout(2000);
  const frame = () => p.locator("#walk canvas").evaluateAll(cs => cs.map(c => c.width && c.toDataURL("image/webp", .3)).join("|"));
  const a = await frame(); await walkTo(.5);
  ok("scrolling changes the walk frames", a.length > 1000 && a !== await frame());
  await p.close();
};
const reduced = async route => {
  const c = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const p = await c.newPage(); await p.goto(`${base}/${route}`, { waitUntil: "load" });
  for (let y = 0; y < 12000; y += 800) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90); }
  ok(`${route || "home"} reduced motion: nothing plays or loops`, await p.evaluate(() => [...document.querySelectorAll("video")].every(v => v.paused) && !document.getAnimations().some(a => a.playState === "running")));
  await c.close();
};
await Promise.all([desk(), home()]);
await Promise.all([aru(), narrow()]);
await doors("keypals", "Explore Keypals", /keypals/);
await doors("aru", "Behind the film", /aru-otoko/);
await Promise.all([reduced("keypals.html"), reduced("")]);
await reduced("aru-otoko");
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }

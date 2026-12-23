// node scripts/check-vitalite.mjs [outDir]   Vitalité page: clothes, turning frames, shop screen, image ratios, links, narrow widths
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/vitalite";
const base = process.env.PREVIEW_URL || "http://localhost:4344";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (width, height, opts = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...opts });
  p.on("pageerror", e => ok(`${width} page error: ${e.message}`, false));
  await p.goto(`${base}/vitalite.html`, { waitUntil: "load" });
  return p;
};
const to = (p, id) => p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: "instant" }), id);

const use = async () => {
  const p = await open(1440, 900);
  ok("the hero picture carries the home window's door", await p.evaluate(() => getComputedStyle(document.querySelector("#hero img").parentElement).viewTransitionName) === "door-vitalite");
  await to(p, "clothes");
  const cards = p.locator("#clothes li > button"), backs = () => cards.evaluateAll(b => b.map(x => +(x.dataset.back === "true")).join(""));
  await cards.nth(1).click(); ok("clicking a garment turns only that one", await backs() === "0100");
  await p.getByRole("button", { name: "Show back" }).click(); ok("Show back turns all four", await backs() === "1111");
  await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/clothes-back.png` });
  await p.getByRole("button", { name: "Show front" }).click(); ok("Show front turns them back", await backs() === "0000");
  await p.getByRole("group", { name: "Iconic colour" }).getByRole("button", { name: "White" }).click();
  ok("a colour changes the garment", (await p.locator("#clothes li:nth-child(3) img").first().getAttribute("src")).includes("graffiti-blue-white-front"));

  await to(p, "about-page");
  const range = p.locator("#about-page input"), pixels = () => p.locator("#about-page canvas").evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, 1600, 900).data; let n = 0; for (let i = 0; i < d.length; i += 4001) n = (n * 31 + d[i]) % 1e9; return n; });
  const box = await p.locator("#about-page canvas").boundingBox();
  await p.mouse.move(box.x + 300, box.y + 200); await p.waitForTimeout(2500);
  const first = await pixels();
  await p.mouse.down(); await p.mouse.move(box.x + 800, box.y + 200, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(400);
  const dragged = +(await range.inputValue());
  ok(`dragging the picture turns him (frame ${dragged})`, dragged > 5 && await pixels() !== first);
  await range.focus(); await p.keyboard.press("End"); await p.waitForTimeout(500);
  ok("the slider works from the keyboard", await range.inputValue() === "23");
  await p.screenshot({ path: `${out}/turned.png` });

  await to(p, "shop");
  const frame = p.locator("#shop iframe");
  for (const [name, file] of [["Product", "product"], ["Cart", "cart"], ["Size guide", "size-guide"], ["Shop", "shop"]]) {
    await p.getByRole("group", { name: "Shop pages" }).getByRole("button", { name, exact: true }).click(); await p.waitForTimeout(700);
    ok(`${name} tab opens ${file}.html`, await frame.evaluate(f => f.contentWindow.location.pathname) === `/vitalite/demo/${file}.html`);
  }
  ok("the screen is off limits until asked", await frame.evaluate(f => f.inert));
  await p.getByRole("button", { name: "Use this page" }).click(); ok("Use this page lets you in", !await frame.evaluate(f => f.inert));
  await frame.evaluate(f => scrollBy({ top: f.getBoundingClientRect().top - 90, behavior: "instant" })); await p.waitForTimeout(500);
  const spot = await frame.evaluate(f => {
    const b = f.getBoundingClientRect(), k = b.width / f.offsetWidth;
    const r = [...f.contentDocument.querySelectorAll("a[href='about.html']")].map(a => a.getBoundingClientRect()).find(r => r.width && r.left > 0 && r.right < f.offsetWidth && r.top >= 0 && r.bottom < f.offsetHeight);
    return r && [b.left + (r.left + r.width / 2) * k, b.top + (r.top + r.height / 2) * k];
  });
  await p.mouse.click(...spot); await p.waitForTimeout(1500);
  ok("the shop can be clicked through", (await frame.evaluate(f => f.contentWindow.location.pathname)).endsWith("about.html"));
  const hrefs = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].map(a => a.href))].filter(h => h.startsWith(location.origin)));
  const dead = (await Promise.all(hrefs.map(async h => [h, (await p.request.head(h.replace(/demo\/$/, "demo/index.html"))).status()]))).filter(([, s]) => s !== 200);
  ok(`${hrefs.length} links on this site answer ${dead}`, !dead.length);
  await p.close();
};
const doors = async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`${base}/`, { waitUntil: "load" });
  await p.locator("#vitalite").getByRole("link", { name: "Vitalité", exact: true }).click(); await p.waitForURL(/vitalite/); await p.waitForTimeout(900);
  ok("the home window opens this page", await p.locator("h1 img[alt='Vitalité']").count() === 1);
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#vitalite$/); await p.waitForTimeout(900);
  const top = await p.evaluate(() => document.getElementById("vitalite").getBoundingClientRect().top);
  ok(`All work returns to the Vitalité window (top ${Math.round(top)})`, top > -40 && top < 500);
  await p.close();
};
const sizes = async () => {
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    const p = await open(w, h);
    for (const id of ["clothes", "about-page", "shop", "photos"]) { await to(p, id); await p.waitForTimeout(500); }
    const r = await p.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      bent: [...document.querySelectorAll("main img")].filter(i => i.naturalWidth && i.clientWidth && Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > .015).map(i => i.getAttribute("src")),
      broken: [...document.querySelectorAll("main img")].filter(i => i.clientWidth && !i.naturalWidth).map(i => i.src),
      cut: [...document.querySelectorAll("main button, main a, main h1, main h2, main h3, main p, main input")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth || b.left < 0); }).map(e => e.textContent || e.tagName),
      words: document.querySelector("main").innerText.split(/\s+/).filter(x => /\w/.test(x)).length,
    }));
    ok(`${w}px: no sideways scroll, pictures whole and in proportion ${JSON.stringify(r)}`, r.over <= 0 && !r.cut.length && !r.bent.length && !r.broken.length);
    if (w !== 1440 && w !== 390) await p.screenshot({ path: `${out}/${w}.png`, fullPage: true });
    await p.close();
  }
};
const still = async () => {
  const p = await open(1440, 900, { reducedMotion: "reduce" });
  await to(p, "clothes"); await p.waitForTimeout(600);
  ok("reduced motion: nothing sways or spins", await p.locator("#clothes li > button").first().evaluate(b => getComputedStyle(b).animationName === "none" && parseFloat(getComputedStyle(b.firstElementChild).transitionDuration) === 0));
  await p.close();
};
for (const part of [use, doors, sizes, still]) await part();
await browser.close();
console.log(fails.length ? `${fails.length} failed` : "all good");
process.exit(fails.length ? 1 : 0);

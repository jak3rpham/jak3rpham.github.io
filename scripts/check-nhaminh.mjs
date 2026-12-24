// PREVIEW_URL=http://127.0.0.1:4343 node scripts/check-nhaminh.mjs [desktop|phone|widths|still] [outDir]
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const PARTS = ["desktop", "phone", "widths", "still"];
const only = PARTS.includes(process.argv[2]) ? process.argv[2] : null;
const out = process.argv[only ? 3 : 2] || "artifacts/nhaminh";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:4343";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };

const DAY = [
  ["Morning", "Đã uống rồi", "Dad took his morning pill.", "Taken", "drink"],
  ["Noon", "Báo con: ổn", "Dad says he’s fine.", "He’s fine", "wave"],
  ["Afternoon", "Ghi số đo", "Dad logged his blood pressure.", "Logged", "cuff"],
  ["Evening", "Đã uống rồi", "Dad took his evening pill.", "Taken", "drink"],
];

const open = async (width, height, more = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...more });
  p.setDefaultTimeout(8000);
  p.on("pageerror", e => ok(`${width} page error: ${e.message}`, false));
  await p.goto(`${base}/nha-minh.html`, { waitUntil: "load" });
  await p.waitForTimeout(400);
  return p;
};
const loadAll = p => p.evaluate(async () => {
  document.querySelectorAll("main img").forEach(i => { i.loading = "eager"; });
  await Promise.all([...document.querySelectorAll("main img")].map(i => i.decode().catch(() => {})));
});
const shots = async (p, name) => {
  const total = await p.evaluate(() => document.documentElement.scrollHeight), step = p.viewportSize().height - 80;
  for (let y = 0, i = 0; y < total && i < 14; y += step, i++) {
    await p.evaluate(v => scrollTo({ top: v, behavior: "instant" }), y);
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/${name}-${String(i).padStart(2, "0")}.png` });
  }
};
const layout = async (p, w) => {
  await loadAll(p);
  const r = await p.evaluate(() => {
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1; };
    const imgs = [...document.querySelectorAll("main img")].filter(vis);
    const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    return {
      over: document.documentElement.scrollWidth - innerWidth,
      out: [...document.querySelectorAll("main :is(a,button,h1,h2,h3,p,li)")].filter(e => { const b = e.getBoundingClientRect(); return vis(e) && !e.closest("dialog") && (b.left < -1 || b.right > innerWidth + 1); }).map(e => e.textContent.slice(0, 30)),
      h1: document.querySelectorAll("h1").length,
      small: [...document.querySelectorAll("main *")].filter(e => vis(e) && own(e) && parseFloat(getComputedStyle(e).fontSize) < 14).length,
      tight: [...document.querySelectorAll("main button")].filter(e => vis(e) && Math.min(e.offsetWidth, e.offsetHeight) < 43).map(e => e.textContent || e.ariaLabel),
      missing: imgs.filter(i => !i.naturalWidth).map(i => i.src),
      bent: imgs.filter(i => i.naturalWidth && getComputedStyle(i).objectFit !== "cover" && Math.abs(i.offsetWidth / i.offsetHeight / (+i.getAttribute("width") / +i.getAttribute("height")) - 1) > .02).map(i => i.src),
      attrs: imgs.filter(i => i.naturalWidth && Math.abs(i.getAttribute("width") / i.getAttribute("height") / (i.naturalWidth / i.naturalHeight) - 1) > .02).map(i => i.src),
      dash: /[–—]/.test(document.querySelector("main").innerText),
      rooms: [...document.querySelectorAll("main h2, main h3")].map(h => h.textContent),
    };
  });
  ok(`${w}: no sideways overflow (${r.over})`, r.over <= 0);
  ok(`${w}: text and buttons stay inside the page ${r.out}`, !r.out.length);
  ok(`${w}: one h1`, r.h1 === 1);
  ok(`${w}: the sign fits`, await p.locator("h1").evaluate(e => e.getBoundingClientRect().right + 7 <= innerWidth));
  ok(`${w}: no text under 14px`, r.small === 0);
  ok(`${w}: buttons are large enough ${r.tight}`, !r.tight.length);
  ok(`${w}: every image loads ${r.missing}`, !r.missing.length);
  ok(`${w}: images keep their proportions ${r.bent} ${r.attrs}`, !r.bent.length && !r.attrs.length);
  ok(`${w}: no long dashes`, !r.dash);
  const want = ["Today’s pills", "Medicine cabinet", "Cháu Bi, the voice assistant", "Prescription scan", "Family profiles", "Medicine and food warnings", "Google Calendar and Tasks", "Calling Dad", "Health limits", "Demo film"];
  ok(`${w}: every feature is there`, want.every(t => r.rooms.includes(t)));
};

const status = p => p.locator("#checkin [role=status]").textContent();
const row = (p, t) => p.locator("#checkin li", { hasText: new RegExp(`^${t}`) }).locator("em").textContent();
const onScreen = l => l.evaluate(e => { const b = e.getBoundingClientRect(); return b.top >= 56 && b.bottom <= innerHeight + 1; });
const day = async (p, w, press) => {
  await p.locator("#checkin").scrollIntoViewIfNeeded();
  for (const [i, [time, button, news, state, pose]] of DAY.entries()) {
    const b = p.locator("#checkin").getByRole("button", { name: button, exact: true });
    ok(`${w} ${time}: nothing announced before the press`, !(await status(p)) && (await row(p, time)) === "Not yet");
    if (w === "phone") ok(`${w} ${time}: the button is on screen`, await onScreen(b) || i === 0);
    await press(p, b);
    await p.waitForTimeout(1000);
    ok(`${w} ${time}: the children see it`, (await status(p)) === news && (await row(p, time)) === state);
    ok(`${w} ${time}: the news is on screen`, await onScreen(p.locator("#checkin [role=status] span")));
    ok(`${w} ${time}: Dad moves`, await p.locator(`#checkin img[src$="dad-${pose}.svg"]`).evaluate(e => getComputedStyle(e).opacity === "1"));
    await p.screenshot({ path: `${out}/${w}-${time.toLowerCase()}.png` });
    const next = p.getByRole("button", { name: i < 3 ? `Next: ${DAY[i + 1][0].toLowerCase()}` : "Start again" });
    await press(p, next);
    await p.waitForTimeout(700);
  }
  ok(`${w}: the day starts again`, !(await status(p)) && (await row(p, "Morning")) === "Not yet" && (await row(p, "Evening")) === "Not yet");
};
const table = async (p, w, press) => {
  const say = p.locator("#apps [role=status]");
  for (const [food, word] of [["Grapefruit", "warns against grapefruit"], ["Oranges", "suggests oranges"], ["Tangerines", "suggests tangerines"], ["Water", "suggests water"]]) {
    await press(p, p.getByRole("button", { name: food, exact: true }));
    ok(`${w}: ${food} gets an answer`, (await say.textContent()).includes(word));
  }
};

const click = (p, l) => l.click();
const tap = (p, l) => l.tap();
const key = async (p, l) => { await l.focus(); await p.keyboard.press("Enter"); };

const run = {
  async desktop() {
    const p = await open(1440, 900);
    const sent = [];
    p.on("request", q => { if (q.method() !== "GET") sent.push(q.url()); });
    await layout(p, 1440);
    await shots(p, "d");
    await day(p, "desktop", click);
    await p.getByRole("button", { name: "Evening", exact: true }).click();
    ok("the time buttons change the day", (await p.locator("[data-time]").getAttribute("data-time")) === "evening");
    await p.getByRole("button", { name: "Morning", exact: true }).click();
    await day(p, "keyboard", key);
    ok("after the keyboard run the focus is on Dad’s phone", await p.evaluate(() => document.activeElement.textContent === "Đã uống rồi"));
    ok("nothing is sent or stored", !sent.length && await p.evaluate(() => !JSON.stringify({ ...localStorage, ...sessionStorage }).match(/Amlodipine|Mười|taken/i)));
    await table(p, "desktop", click);
    await p.getByRole("button", { name: "Speak to Cháu Bi" }).click();
    ok("Cháu Bi listens", await p.locator('#apps img[src*="parent-speak"]').isVisible());
    await p.getByRole("button", { name: "Back to the chat" }).click();
    ok("and goes back to the chat", await p.locator('#apps img[src*="parent-chau-bi"]').isVisible());
    const shot = p.getByRole("button", { name: /^Enlarge: A hospital appointment, the day/ });
    await key(p, shot);
    ok("an app screen opens larger", await p.locator("dialog[open] img").evaluate(e => e.offsetWidth > 1000));
    await p.screenshot({ path: `${out}/d-large.png` });
    await p.keyboard.press("Escape");
    ok("Escape closes it", !(await p.locator("dialog[open]").count()));
    await p.getByRole("button", { name: /^Play the demo film/ }).click();
    const film = p.locator('iframe[src*="5CNx1tlCGSM"]');
    ok("the film opens from the street", await film.waitFor({ timeout: 5000 }).then(() => true, () => false));
    await p.keyboard.press("Escape");
    ok("Escape closes the film", await film.waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false));
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p.getByRole("button", { name: "Watch the film" }).click();
    ok("the film opens from the top", await film.waitFor({ timeout: 5000 }).then(() => true, () => false));
    await p.keyboard.press("Escape");
    await film.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    for (const [n, href] of [["Open the app", "https://ai-riser-namdosan-fa737.web.app"], ["Source code", "https://github.com/jak3rpham/ai-riser-namdosan"]]) {
      const a = p.getByRole("link", { name: n });
      ok(`${n} opens in a new tab`, (await a.getAttribute("target")) === "_blank" && (await a.getAttribute("href")) === href);
    }
    await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#nhaminh$/); await p.waitForTimeout(900);
    const top = await p.evaluate(() => document.getElementById("nhaminh").getBoundingClientRect().top);
    ok(`All work returns to the Nhà Mình window (top ${Math.round(top)})`, top > 40 && top < 400);
    await p.locator('#nhaminh a[href*="nha-minh"], a#nhaminh').first().click(); await p.waitForURL(/nha-minh/);
    ok("the window opens the page", await p.locator("h1").textContent() === "Nhà Mình");
    await p.close();
  },
  async phone() {
    const p = await open(390, 844, { hasTouch: true, isMobile: true });
    await layout(p, 390);
    await shots(p, "m");
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await day(p, "phone", tap);
    await table(p, "phone", tap);
    await p.getByRole("button", { name: /^Enlarge: Warnings to avoid/ }).tap();
    ok("phone: a wide screen opens at full size and scrolls", await p.locator("dialog[open] div").evaluate(e => e.scrollWidth > e.clientWidth && e.getBoundingClientRect().right <= innerWidth));
    await p.getByRole("button", { name: "Close" }).tap();
    ok("phone: Close closes it", !(await p.locator("dialog[open]").count()));
    await p.close();
  },
  async widths() {
    for (const w of [320, 620, 768, 1024, 1101, 1280, 1920]) {
      const p = await open(w, 900);
      await layout(p, w);
      await p.locator("#checkin").getByRole("button", { name: "Đã uống rồi" }).click();
      const clash = await p.evaluate(() => {
        const box = q => document.querySelector(q).getBoundingClientRect();
        const app = document.querySelector("#checkin [lang=vi]").getBoundingClientRect(), art = box('#checkin img[src$="parents.svg"]');
        return innerWidth <= 620 ? 0 : app.top < art.top - 1 || app.bottom > art.bottom + 1 || app.left < art.left + art.width * .4;
      });
      ok(`${w}: the phone stays in the room and off Dad`, !clash);
      await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${out}/w${w}.png`, fullPage: true });
      await p.close();
    }
  },
  async still() {
    const p = await open(1440, 900, { reducedMotion: "reduce" });
    ok("still: nothing moves", await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length === 0));
    await day(p, "still", click);
    ok("still: nothing moves after the day", await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length === 0));
    await layout(p, "still");
    await p.close();
  },
};
for (const part of only ? [only] : PARTS) await run[part]();
await browser.close();
console.log(fails.length ? `${fails.length} FAILED` : "all passed");
process.exit(fails.length ? 1 : 0);

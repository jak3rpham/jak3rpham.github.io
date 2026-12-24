// node scripts/check-messtar.mjs [desktop|phone|scenes|touch|widths|still|clear] [outDir]   Messtar page. No part named: runs all, one after the other.
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const PARTS = ["desktop", "phone", "scenes", "touch", "widths", "still", "clear"];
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
const go = async (p, id) => { await p.evaluate(i => scrollTo({ top: document.getElementById(i).getBoundingClientRect().top + scrollY - 60, behavior: "instant" }), id); await p.waitForTimeout(500); };
const text = (p, sel) => p.locator(sel).first().innerText();
const settle = async (p, sel) => { let was = ""; for (let i = 0; i < 12; i++) { const now = await text(p, sel); if (i > 3 && now === was) return now; was = now; await p.waitForTimeout(700); } return was; };
const middle = (p, sel) => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, sel);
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
    ok("Open Messtar points to the app", (await p.getByRole("link", { name: "Open Messtar" }).evaluateAll(a => a.length === 2 && a.every(x => x.href === "https://messtar.app/"))));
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
  scenes: async () => {
    const p = await open({ viewport: { width: 1440, height: 900 } });
    await go(p, "western");
    const date = "#western [class*=date]", today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    ok("the wheel stops at today", (await settle(p, date)) === today);
    const wheel = p.getByRole("slider", { name: "Date" }), days = async () => Number(await wheel.getAttribute("aria-valuenow"));
    const d0 = await days(), [cx, cy, w] = await middle(p, "#western [role=slider]");
    await p.mouse.move(cx, cy - w * .24); await p.mouse.down();
    for (let i = 1; i <= 12; i++) await p.mouse.move(cx - Math.sin(i * Math.PI / 24) * w * .24, cy - Math.cos(i * Math.PI / 24) * w * .24);
    await p.waitForTimeout(80); await p.mouse.up();
    const d1 = await days();
    ok(`a quarter turn moves the date a quarter of a year (${d1 - d0} days)`, Math.abs(d1 - d0 - 91.3) < 3);
    ok("the Sun follows the pointer", await p.evaluate(([x, y]) => { const r = document.querySelector("#western img[src*='/sun.']").getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) < 24; }, [cx - w * .24, cy]));
    await wheel.focus(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("PageUp");
    ok("arrow and Page keys move the date", (await days()) === d1 + 31);
    await p.keyboard.press("Home"); ok("Home returns to today", (await text(p, date)) === today);

    await go(p, "tuvi");
    const palace = p.locator("#tuvi button"), craneAt = () => middle(p, "#tuvi [class*=crane] img");
    ok("twelve palaces", (await palace.count()) === 12);
    const c0 = await craneAt();
    await p.getByRole("button", { name: "Tài Bạch, Wealth" }).click(); await p.waitForTimeout(1100);
    ok("picking a palace shows its name", /Tài Bạch\s+Wealth/.test(await text(p, "#tuvi [aria-live]")));
    ok("and lights the three it is read with", await p.evaluate(() => [...document.querySelectorAll("#tuvi [data-with]")].map(b => b.ariaLabel.split(", ")[1]).sort().join() === "Ancestry,Career,Destiny"));
    ok("and the crane flies there", Math.hypot((await craneAt())[0] - c0[0], (await craneAt())[1] - c0[1]) > 300);
    await p.keyboard.press("ArrowRight"); ok("arrow keys go to the next palace", /Children/.test(await text(p, "#tuvi [aria-live]")) && await p.evaluate(() => /Children/.test(document.activeElement.ariaLabel)));

    await go(p, "numerology");
    const name = p.getByLabel("Name"), sum = "#numerology [aria-live]";
    ok("Minh An adds up to 32, then 5", /32\.\s+3 \+ 2 = 5/.test(await text(p, sum)));
    await name.fill("Đỗ Thị Ánh"); ok("Vietnamese letters count (43, 7)", /43\.\s+4 \+ 3 = 7/.test(await text(p, sum)));
    await name.fill("Nguyen Thi Phuong Nguyen"); await shot(p, "long-name-1440");
    ok("a long name stays on screen", await p.evaluate(() => { const r = [...document.querySelectorAll("#numerology b")].map(b => b.getBoundingClientRect()); return r.length === 21 && r.every(q => q.left >= 0 && q.right <= innerWidth); }));
    await name.fill(""); ok("an empty name asks for a letter", (await text(p, sum)) === "Type at least one letter.");

    await go(p, "iching");
    const toss = p.locator("#iching button");
    const [tx, ty] = await middle(p, "#iching button"); for (let i = 0; i < 3; i++) await p.mouse.click(tx, ty); await p.waitForTimeout(1300);
    ok("quick clicks count as one toss", (await p.locator("#iching [data-line]").count()) === 1);
    await toss.focus();
    for (let i = 0; i < 5; i++) { await p.keyboard.press("Enter"); await p.waitForTimeout(1050); }
    ok("six tosses make a hexagram with its name", (await p.locator("#iching [data-line]").count()) === 6 && /Hexagram \d+, \S/.test(await text(p, "#iching [aria-live]")));
    await shot(p, "hexagram-1440");
    await toss.click(); ok("Start again clears the lines", (await p.locator("#iching [data-line]").count()) === 0);

    await go(p, "lunar");
    const moon = p.getByRole("slider", { name: "Day of the lunar month" }), day = async () => Number(await moon.getAttribute("aria-valuenow"));
    const [mx, my] = await middle(p, "#lunar [role=slider]");
    await p.mouse.move(mx, my); await p.mouse.down(); await p.mouse.move(mx - 600, my, { steps: 12 }); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(900);
    const m1 = await day(); ok(`dragging the Moon left goes to later days (day ${m1})`, m1 >= 17 && m1 <= 20);
    await p.mouse.click(mx + 236, my); await p.waitForTimeout(900); ok("clicking the next moon brings it to the middle", (await day()) === m1 + 1);
    await moon.focus(); for (let i = m1 + 1; i < 31; i++) await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(900); ok("after day 30 comes day 1, a new moon", (await day()) === 1 && /New moon/i.test(await text(p, "#lunar [class*=day]")));

    await go(p, "birth");
    const D = p.getByLabel("Day", { exact: true }), Y = p.getByLabel("Year"), M = p.locator("#birth select"), out = "#birth [aria-live]", err = "#birth [role=alert]";
    ok("the sample date gives Pisces and 33", /Pisces/.test(await text(p, out)) && /33/.test(await text(p, out)));
    const sent = []; p.on("request", r => sent.push(r.url()));
    await D.fill("20"); await M.selectOption("7"); await Y.fill("1969");
    const r1 = await text(p, out); ok("20 July 1969 gives Cancer, a waxing crescent and 7", /Cancer/.test(r1) && /Waxing crescent/i.test(r1) && /\b7\b/.test(r1));
    for (const [d, m, y, msg] of [["31", "2", "2000", /does not exist/], ["1", "1", "1890", /1900/], ["1", "1", "2090", /has passed/], ["", "1", "2000", /Enter a day/]]) {
      await Y.fill(y); await M.selectOption(m); await D.fill(d); ok(`${d || "no day"}/${m}/${y} is refused`, msg.test(await text(p, err)));
    }
    await D.fill("9"); ok("a good date clears the message", (await p.locator(err).textContent()) === "" && /Capricorn/.test(await text(p, out)));
    ok(`the date is not saved or sent ${sent.join(" ")}`, !sent.some(u => !u.startsWith(base) || /1969|2000/.test(u)) && await p.evaluate(() => !document.cookie && !/1969|2000/.test(JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href)));

    await go(p, "checker");
    for (const [n, word, why] of [["Venus in Aries", "Rejected", "Venus is in Taurus."], ["You will win", "Rejected", "doesn’t allow"], ["With the Moon", "Kept", "The Moon is in Capricorn."]]) {
      await p.getByRole("button", { name: n }).click(); const v = await text(p, "#checker [aria-live]"); ok(`${n}: ${word}`, v.includes(word) && v.includes(why));
    }
    await go(p, "accuracy");
    ok("the line on the Moon is 16.5 of 1865 arcseconds", await p.evaluate(() => { const i = document.querySelector("#accuracy div img").getBoundingClientRect(), l = document.querySelector("#accuracy i").getBoundingClientRect(); return Math.abs(l.height / i.width - 16.5 / 1865) < .0002; }));

    await go(p, "app");
    for (const n of ["Western astrology", "Tarot", "I Ching"]) {
      await p.locator("#app").getByRole("button", { name: n }).click(); await p.waitForTimeout(1100);
      ok(`${n} brings its screen to the middle`, await p.evaluate(n => { const i = document.querySelector("#app img[data-on]"), r = i.getBoundingClientRect(); return i.alt.startsWith(n) && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 12; }, n));
    }
  },
  touch: async () => {
    const p = await open(PHONE), c = await p.context().newCDPSession(p);
    const swipe = async (from, to, steps = 12) => {
      const pt = i => [{ x: from[0] + (to[0] - from[0]) * i / steps, y: from[1] + (to[1] - from[1]) * i / steps }];
      await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(0) });
      for (let i = 1; i <= steps; i++) { await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(i) }); await p.waitForTimeout(16); }
      await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(900);
    };
    const val = n => p.getByRole("slider", { name: n }).getAttribute("aria-valuenow").then(Number);
    await go(p, "western"); await settle(p, "#western [class*=date]");
    const d0 = await val("Date"), [cx, cy, w] = await middle(p, "#western [role=slider]");
    await swipe([cx, cy - w * .24], [cx - w * .24, cy - w * .2]);
    ok(`a finger moves the Sun (${(await val("Date")) - d0} days)`, (await val("Date")) - d0 > 30);
    const y0 = await p.evaluate(() => scrollY); await swipe([cx, cy], [cx, cy - 250]);
    ok("the page scrolls from the wheel", (await p.evaluate(() => scrollY)) - y0 > 60);
    await go(p, "tuvi"); await p.getByRole("button", { name: "Tử Tức, Children" }).tap(); await p.waitForTimeout(1100);
    ok("a tap picks a palace", /Children/.test(await text(p, "#tuvi [aria-live]"))); await shot(p, "tuvi-390");
    await go(p, "numerology"); await p.getByLabel("Name").fill("Nguyen Thi Phuong Nguyen"); await p.waitForTimeout(600); await shot(p, "long-name-390");
    ok("a long name stays on screen and readable", await p.evaluate(() => [...document.querySelectorAll("#numerology b")].every(b => { const q = b.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && parseFloat(getComputedStyle(b).fontSize) >= 32; })));
    await go(p, "iching"); for (let i = 0; i < 6; i++) { await p.locator("#iching button").tap(); await p.waitForTimeout(1050); }
    ok("six taps make a hexagram", /Hexagram \d+/.test(await text(p, "#iching [aria-live]"))); await shot(p, "hexagram-390");
    await go(p, "lunar"); const [mx, my] = await middle(p, "#lunar [role=slider]"), m0 = await val("Day of the lunar month");
    await swipe([mx + 100, my], [mx - 100, my]); ok(`a swipe changes the Moon (day ${await val("Day of the lunar month")})`, (await val("Day of the lunar month")) > m0);
    await go(p, "checker"); await p.getByRole("button", { name: "Venus in Aries" }).tap(); ok("a tap checks a sentence", /Rejected/.test(await text(p, "#checker [aria-live]")));
    await p.locator("#app [role=group]").first().scrollIntoViewIfNeeded(); const [rx] = await middle(p, "#app [role=group]"), was = await p.locator("#app img[data-on]").getAttribute("alt");
    await swipe([rx + 130, 500], [rx - 130, 500]); await p.waitForTimeout(500);
    ok("a swipe shows the next app screen", (await p.locator("#app img[data-on]").getAttribute("alt")) !== was);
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
      await p.getByRole("slider", { name: "Turn the sky" }).focus();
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

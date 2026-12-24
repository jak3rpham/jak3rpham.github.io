import { project, unproject } from "./geometry";
import { VIEWS, type RoomId } from "./scenes";

type Spot = { x: number; y: number; z: number };
type Frame = readonly ["sit" | "go", number];
type Home = Spot & { min: number; max: number; tint: string };

const DIR = "/images/keypals/house";
const COLUMNS = 6, FEET = .886, GO = 1.36, BOX = 3.277;
const F = {
  look: 0, down: 7, up: 10, happy: 13, closed: 14, wink: 17, mlem: 18, pat: 19, groom: 21, stand: 23,
  walk: 0, crouch: 8, leap: 10, pin: 11, fall: 12, land: 13, loaf: 14, sleep: 17, belly: 20, stretch: 22, reach: 23,
};
const day = "none", late = "brightness(.97) saturate(1.05) sepia(.08)";

export const HOMES: Record<RoomId, { desk: Home; phone: Home }> = {
  living: { desk: { x: 1.56, y: 1.36, z: 1.3, min: -4.68, max: 4.68, tint: day }, phone: { x: 0, y: 2.24, z: -.2, min: -1.2, max: 1.2, tint: day } },
  hall: { desk: { x: -1.6, y: 0, z: .9, min: -4.6, max: 4.6, tint: day }, phone: { x: 0, y: 0, z: .9, min: -1.6, max: 1.6, tint: day } },
  desk: { desk: { x: .2, y: 0, z: -1.2, min: -2.5, max: 2.5, tint: day }, phone: { x: 0, y: 0, z: -1.1, min: -1, max: 1, tint: day } },
  play: { desk: { x: -.6, y: 0, z: 1.2, min: -4.6, max: 5, tint: late }, phone: { x: .2, y: 0, z: 1.5, min: -1.7, max: 1.9, tint: late } },
  work: { desk: { x: 1.1, y: 0, z: 1.2, min: -4.5, max: 5, tint: late }, phone: { x: -.9, y: 0, z: 1.6, min: -1.6, max: 1.6, tint: late } },
  study: { desk: { x: 4.05, y: .7, z: .1, min: 3.6, max: 4.6, tint: "brightness(.86) saturate(.95)" }, phone: { x: 1.35, y: -.55, z: 2.4, min: -1.6, max: 1.6, tint: "brightness(.84) saturate(.95)" } },
  tv: { desk: { x: -2.7, y: 0, z: 1.9, min: -4.6, max: 3, tint: "brightness(.8) sepia(.12)" }, phone: { x: .5, y: 0, z: 1.6, min: -1.5, max: 1.6, tint: "brightness(.8) sepia(.12)" } },
  bed: { desk: { x: 1.72, y: .3, z: .7, min: 1.72, max: 1.72, tint: "brightness(.78) saturate(.92)" }, phone: { x: .1, y: .28, z: .7, min: .1, max: .1, tint: "brightness(.78) saturate(.92)" } },
};

const PERCHES: Record<"desk" | "phone", (Spot & { r: number })[]> = {
  desk: [
    { x: -5.46, y: 2.1, z: -1.94, r: .8 }, { x: -2.99, y: 1.05, z: -1.88, r: .75 }, { x: -1.35, y: .85, z: -2.7, r: .6 },
    { x: 3.9, y: 2.05, z: -2, r: .9 }, { x: 4.2, y: 3.62, z: -3.3, r: 1.2 }, { x: 5, y: .28, z: 1.3, r: .6 },
  ],
  phone: [
    { x: .02, y: 1.56, z: -2.3, r: .5 }, { x: -1.75, y: 1.45, z: -2.6, r: .7 }, { x: 1.55, y: 3.36, z: -3.5, r: .8 }, { x: -1.6, y: .2, z: 1.1, r: .5 },
  ],
};

type Atlas = { sit: ImageBitmap; go: ImageBitmap | null };
type Act = { frames: readonly Frame[]; step: number; start: number; end: number };
type Jump = { from: Spot; to: Spot; start: number; time: number; lift: number; drop: boolean };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const open = async (src: string) => { const r = await fetch(src); if (!r.ok) throw new Error(src); return createImageBitmap(await r.blob()); };

export type Parts = { house: HTMLElement; actor: HTMLElement; canvas: HTMLCanvasElement; shadow: HTMLElement; toy: HTMLElement; still: HTMLElement | null };

/** One cat for the whole page. It lives in room units, follows the room on screen and draws itself on a small canvas. */
export class Cat {
  room: RoomId = "living";
  coat = "cam";
  private watching = false;
  onRoom: (id: RoomId) => void = () => {};
  private stages: { id: RoomId; el: HTMLElement; left: number; top: number; w: number; h: number }[] = [];
  private atlases = new Map<string, Promise<Atlas>>();
  private atlas: Atlas | null = null;
  private pos: Spot = { ...HOMES.living.desk };
  private walkTo: number | null = null;
  private jump: Jump | null = null;
  private landed = 0;
  private act: Act | null = null;
  private left = false;
  private travelled = 0;
  private bounce = 0;
  private speed = 0;
  private dip = 0;
  private hits = 0;
  private lastInput = 0;
  private nextIdle = 0;
  private blink = 0;
  private pointer = { x: 0, y: 0, at: -1e9 };
  private toy = { x: 0, y: 1.6, vx: 0, vy: 0, tx: 0, ty: 1.6, at: -1e9, pounce: 0 };
  private wear = 0;
  private now = 0;
  private frame = 0;
  private drawn = "";
  private readonly phone: MediaQueryList;
  private readonly still: MediaQueryList;
  private readonly observer: ResizeObserver;

  constructor(private readonly p: Parts) {
    this.phone = matchMedia("(max-width: 820px)");
    this.still = matchMedia("(prefers-reduced-motion: reduce)");
    this.observer = new ResizeObserver(() => this.measure());
    this.observer.observe(p.house);
    this.measure();
    this.room = this.visible();
    this.pos = { ...this.home };
    const o = p.canvas; o.width = o.height = this.small ? 348 : 522;
    void this.setCoat("cam");
    this.frame = requestAnimationFrame(this.tick);
  }
  destroy() { cancelAnimationFrame(this.frame); this.observer.disconnect(); }

  private get size() { return this.phone.matches ? "phone" as const : "desk" as const; }
  private get small() { return this.phone.matches; }
  private get home() { return HOMES[this.room][this.size]; }
  private get view() { return VIEWS[this.room][this.size]; }
  private get calm() { return this.still.matches; }
  private stage() { return this.stages.find(s => s.id === this.room)!; }

  private measure() {
    const o = this.p.house.getBoundingClientRect();
    this.stages = [...this.p.house.querySelectorAll<HTMLElement>("[data-stage]")].map(el => {
      const b = el.getBoundingClientRect();
      return { id: el.dataset.stage as RoomId, el, left: b.left - o.left, top: b.top - o.top, w: b.width, h: b.height };
    });
    this.drawn = "";
  }
  private visible(): RoomId {
    const top = -this.p.house.getBoundingClientRect().top, end = top + innerHeight;
    const seen = (s: { top: number; h: number }) => Math.max(0, Math.min(end, s.top + s.h) - Math.max(top + 60, s.top));
    let best = this.stages[0], most = -1;
    for (const s of this.stages) { const v = seen(s) * (s.id === this.room ? 1.25 : 1); if (v > most) { most = v; best = s; } }
    return best.id;
  }

  private load(coat: string) {
    let a = this.atlases.get(coat);
    if (!a) {
      const end = this.small ? "-s.webp" : ".webp";
      a = open(`${DIR}/cat-${coat}-sit${end}`).then(sit => {
        const atlas: Atlas = { sit, go: null };
        void open(`${DIR}/cat-${coat}-go${end}`).then(go => { atlas.go = go; this.drawn = ""; }, () => {});
        return atlas;
      });
      a.catch(() => this.atlases.delete(coat));
      this.atlases.set(coat, a);
      const old = [...this.atlases.keys()].filter(k => k !== this.coat && k !== coat); if (old.length > 2) this.atlases.delete(old[0]);
    }
    return a;
  }
  preload(coat: string) { void this.load(coat).catch(() => {}); }
  async setCoat(coat: string) {
    const turn = ++this.wear, first = !this.atlas;
    const atlas = await this.load(coat).catch(() => null);
    if (!atlas || turn !== this.wear) return;
    this.atlas = atlas; this.coat = coat; this.drawn = ""; this.p.actor.dataset.coat = coat;
    if (!first) { this.speed = -7; this.play([["sit", F.happy]], 900); }
  }

  watch(on: boolean) { this.watching = on; }
  look(x: number, y: number) { this.pointer = { x, y, at: this.now }; }
  private play(frames: readonly Frame[], time: number, step = time / frames.length) { this.act = { frames, step, start: this.now, end: this.now + time }; }

  /** A key was pressed somewhere: the cat bats along with it. */
  type() {
    this.lastInput = this.now; this.hits++;
    if (this.room === "bed") { this.play([["go", F.sleep + 2]], 1100); return; }
    if (this.jump || this.walkTo !== null) return;
    this.speed = Math.min(this.speed, -2.4);
    if (this.hits % 9 === 0) this.play([["sit", F.happy]], 700);
    else this.play([["sit", F.pat + (this.hits % 2)]], 210);
  }
  pet() {
    this.lastInput = this.now; this.speed = -6;
    if (this.room === "bed") this.play([["go", F.sleep + 2]], 1500);
    else if (this.hits++ % 4 === 3 && this.room !== "living" && this.room !== "study") this.play([["go", F.belly], ["go", F.belly + 1]], 1800, 300);
    else this.play([["sit", F.happy]], 1000);
  }
  /** The cat hops along the big keycaps. */
  hop(x: number) { this.lastInput = this.now; const h = this.home; this.to({ x: clamp(x, h.min, h.max), y: h.y, z: h.z }, true); if (!this.jump) { this.dip = 1; this.type(); } }
  get x() { return this.jump ? this.jump.to.x : this.pos.x; }

  /** Moves the feather to a point on screen, or by steps with the arrow keys. */
  tease(x: number, y: number) {
    const s = this.stages.find(q => q.id === "play")!, b = this.p.house.getBoundingClientRect();
    const u = unproject(VIEWS.play[this.size], ((x - b.left - s.left) / s.w) * 100, ((y - b.top - s.top) / s.h) * 100, .8);
    this.aim(u.x, u.y);
  }
  nudge(dx: number, dy: number) { this.aim(this.toy.tx + dx, this.toy.ty + dy); }
  private aim(x: number, y: number) {
    const e = this.small ? 2.1 : 5.4; this.lastInput = this.now;
    Object.assign(this.toy, { tx: clamp(x, -e, e), ty: clamp(y, .55, this.small ? 5 : 5.2), at: this.now });
  }

  private to(spot: Spot, leap = false) {
    const from = this.pos, dx = spot.x - from.x;
    if (Math.abs(dx) < .12 && Math.abs(spot.y - from.y) < .05) return;
    if (this.calm) { this.pos = { ...spot }; this.drawn = ""; return; }
    this.act = null;
    if (!leap && Math.abs(spot.y - from.y) < .05 && Math.abs(spot.z - from.z) < .3) { this.walkTo = spot.x; return; }
    this.walkTo = null; this.left = dx < 0;
    const far = Math.hypot(dx, spot.y - from.y);
    this.jump = { from: { ...from }, to: { ...spot }, start: this.now, time: clamp(260 + far * 70, 300, 720), lift: Math.max(.7, far * .22), drop: false };
  }

  private enter(id: RoomId) {
    const down = this.stages.findIndex(s => s.id === id) > this.stages.findIndex(s => s.id === this.room);
    this.room = id; this.act = null; this.walkTo = null; this.jump = null; this.dip = 0; this.drawn = "";
    this.lastInput = this.now; this.nextIdle = this.now + 3500; this.onRoom(id);
    const h = this.home, spot = { x: h.x, y: h.y, z: h.z };
    if (this.calm) { this.pos = spot; return; }
    const v = this.view, edge = down ? v.y + v.H / 2 + .5 : v.y - v.H / 2 - 2.2;
    this.pos = { ...spot, y: edge };
    this.jump = { from: { ...this.pos }, to: spot, start: this.now, time: down ? 620 : 700, lift: down ? 0 : 1.3, drop: down };
  }

  private hunt(dt: number) {
    const t = this.toy, free = this.now - t.at > 3200;
    if (this.calm) { t.x = t.tx; t.y = t.ty; }
    else {
      const e = this.small ? 1.3 : 2.6;
      const gx = free ? Math.sin(this.now / 1500) * e : t.tx, gy = free ? 1.5 + Math.sin(this.now / 900) * .5 : t.ty;
      if (free) { t.tx = t.x; t.ty = t.y; }
      t.vx += ((gx - t.x) * 60 - t.vx * 9) * dt; t.vy += ((gy - t.y) * 60 - t.vy * 9) * dt;
      t.x += t.vx * dt; t.y += t.vy * dt;
    }
    if (this.jump || (this.act && this.act.frames[0][1] === F.pin && this.act.frames[0][0] === "go")) return;
    const h = this.home;
    const perch = PERCHES[this.size].filter(p => Math.abs(p.x - t.x) < p.r && t.y > p.y + .7 && t.y < p.y + 2.6).sort((a, b) => b.y - a.y)[0];
    if (perch && !free) { if (Math.abs(perch.x - this.pos.x) > .15 || Math.abs(perch.y - this.pos.y) > .1) this.to(perch, true); return; }
    const side = this.pos.x < t.x ? -.75 : .75, goal = clamp(t.x + side, h.min, h.max), ground = { x: goal, y: h.y, z: h.z };
    if (this.pos.y > h.y + .1 || Math.abs(this.pos.z - h.z) > .3) { this.to(ground, true); return; }
    const gap = Math.abs(t.x - this.pos.x);
    if (gap > 1.5) { if (this.calm) this.pos = ground; else { this.walkTo = goal; this.act = null; } }
    else if (this.walkTo !== null && gap < 1) this.walkTo = null;
    if (!this.calm && !free && gap < 1.5 && t.y < 1.5 && this.now > t.pounce && Math.abs(t.vx) < 2.5) {
      t.pounce = this.now + 2400; this.walkTo = null; this.left = t.x < this.pos.x;
      this.jump = { from: { ...this.pos }, to: { x: clamp(t.x + (this.left ? .35 : -.35), h.min, h.max), y: h.y, z: h.z }, start: this.now, time: 380, lift: .8, drop: false };
      setTimeout(() => { if (this.room === "play") this.play([["go", F.pin]], 620); }, 390);
    }
  }

  private idle() {
    if (this.calm || this.act || this.jump || this.walkTo !== null || this.room === "bed" || this.watching) return;
    if (this.now < this.nextIdle || this.now - this.lastInput < 2600) return;
    this.nextIdle = this.now + 4200 + Math.random() * 4200;
    const h = this.home, pick = Math.random();
    if (this.room !== "play" && h.max - h.min > 1 && pick < .34 && this.now - this.pointer.at > 1500) {
      const step = this.room === "living" ? (this.small ? 1.2 : 1.56) : .9 + Math.random() * 1.4;
      const x = clamp(this.pos.x + (Math.random() < .5 ? -step : step), Math.max(h.min, h.x - 2.4), Math.min(h.max, h.x + 2.4));
      this.to({ x, y: h.y, z: h.z }, this.room === "living");
    } else if (pick < .6) this.play([["sit", F.groom], ["sit", F.groom + 1], ["sit", F.groom], ["sit", F.groom + 1]], 1900, 300);
    else if (pick < .72) this.play([["sit", F.mlem]], 500);
    else if (pick < .86) this.play([["go", F.stretch]], 1100);
    else this.play([["go", F.loaf], ["go", F.loaf + 1], ["go", F.loaf]], 3600, 1200);
  }

  private pose(): Frame {
    if (this.jump) {
      if (this.jump.drop) return ["go", F.fall];
      return this.now - this.jump.start < 50 ? ["go", F.crouch] : ["go", F.leap];
    }
    if (this.now < this.landed) return ["go", F.land];
    if (this.walkTo !== null) return ["go", F.walk + (Math.floor(this.travelled / .16) % 8)];
    if (this.act) return this.act.frames[Math.floor((this.now - this.act.start) / this.act.step) % this.act.frames.length];
    if (this.room === "bed") return ["go", F.sleep + (this.calm ? 0 : Math.floor(this.now / 1700) % 2)];
    if (this.watching) return ["sit", this.size === "desk" ? F.up + 2 : F.up + 1];
    if (!this.calm && this.now > this.blink) return ["sit", F.closed];
    let dx = 0, dy = 0;
    if (this.room === "play") { dx = (this.toy.x - this.pos.x) / 2.2; dy = this.toy.y - this.pos.y - 1.5; }
    else if (!this.calm && this.now - this.pointer.at < 4000) {
      const s = this.stage(), b = this.p.house.getBoundingClientRect(), a = project(this.view, this.pos.x, this.pos.y + 1.5, this.pos.z), u = (a.unit * s.w) / 100;
      dx = (this.pointer.x - b.left - s.left - (a.left * s.w) / 100) / (u * 2.6); dy = -(this.pointer.y - b.top - s.top - (a.top * s.h) / 100) / u;
    }
    const third = dx < -.35 ? 0 : dx > .35 ? 2 : 1;
    if (dy > 1.5 && Math.abs(dx) < 1.6) return ["sit", F.up + third];
    if (dy < -1.1 && Math.abs(dx) < 1.6) return ["sit", F.down + third];
    return ["sit", F.look + 3 + Math.round(clamp(dx, -1, 1) * 3)];
  }

  private tick = (t: number) => {
    const dt = Math.min(.05, (t - this.now) / 1000 || .016); this.now = t;
    this.frame = requestAnimationFrame(this.tick);
    const id = this.visible();
    if (id !== this.room) this.enter(id);
    if (!this.atlas) return;
    if (this.room === "play") this.hunt(dt);
    if (this.act && t > this.act.end) this.act = null;
    if (this.jump) {
      const j = this.jump, k = clamp((t - j.start) / j.time, 0, 1), rise = j.drop ? k * k : k;
      const y = j.from.y + (j.to.y - j.from.y) * rise + Math.sin(Math.PI * k) * j.lift;
      this.pos = { x: j.from.x + (j.to.x - j.from.x) * k, y, z: j.from.z + (j.to.z - j.from.z) * k };
      if (k === 1) { this.jump = null; this.pos = { ...j.to }; this.landed = t + (j.drop ? 190 : 110); this.speed = j.drop ? -9 : -5; if (this.room === "living") this.dip = 1; }
    } else if (this.walkTo !== null) {
      const d = this.walkTo - this.pos.x, m = Math.min(Math.abs(d), dt * (this.room === "play" ? 3.4 : 2.1));
      this.left = d < 0; this.pos.x += Math.sign(d) * m; this.travelled += m;
      if (Math.abs(d) < .03) this.walkTo = null;
    }
    this.idle();
    if (t > this.blink + 180) this.blink = t + 2200 + Math.random() * 2600;
    if (this.calm) this.bounce = this.speed = this.dip = 0;
    else { this.speed += (-this.bounce * 420 - this.speed * 20) * dt; this.bounce += this.speed * dt; this.dip *= Math.exp(-dt * 11); }
    this.draw();
  };

  private draw() {
    const s = this.stage(), v = this.view, a = project(v, this.pos.x, this.pos.y, this.pos.z), unit = (a.unit * s.w) / 100, box = unit * BOX;
    const { actor, canvas, shadow, still, toy } = this.p, N = canvas.width;
    let [set, index] = this.pose();
    if (set === "go" && !this.atlas!.go) { set = "sit"; index = this.room === "bed" ? F.closed : F.stand; }
    const flip = set === "go" && this.left && index < F.loaf && index !== F.fall && index !== F.land;
    const x = s.left + (a.left * s.w) / 100, y = s.top + (a.top * s.h) / 100 + this.dip * unit * .13;
    actor.style.transform = `translate3d(${(x - box / 2).toFixed(1)}px,${(y - box * FEET).toFixed(1)}px,0) scale(${(box / 100).toFixed(4)})`;
    const key = `${this.room}${this.size}${this.coat}${set}${index}${flip}${this.bounce.toFixed(3)}`;
    if (key !== this.drawn) {
      this.drawn = key;
      const img = set === "go" ? this.atlas!.go! : this.atlas!.sit, cell = img.width / COLUMNS, size = set === "go" ? N : N / GO, g = canvas.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N);
      g.translate(N / 2, N * FEET); g.scale((flip ? -1 : 1) * (1 - this.bounce * .5), 1 + this.bounce);
      g.drawImage(img, (index % COLUMNS) * cell, Math.floor(index / COLUMNS) * cell, cell, cell, -size / 2, -size * FEET, size, size);
      canvas.style.filter = this.home.tint;
      actor.dataset.ready = "true"; actor.dataset.room = this.room;
      if (still) still.hidden = true;
    }
    const floor = this.jump ? this.jump.to : this.pos, f = project(v, this.pos.x, floor.y, this.jump ? this.pos.z : floor.z), high = Math.max(0, this.pos.y - floor.y);
    shadow.style.transform = `translate3d(${(s.left + (f.left * s.w) / 100).toFixed(1)}px,${(s.top + (f.top * s.h) / 100).toFixed(1)}px,0) scale(${((f.unit * s.w) / 1e4 / (1 + high * .5)).toFixed(4)})`;
    shadow.style.opacity = this.room === "bed" ? "0" : String(clamp(.42 - high * .14, 0, .42));
    if (this.room === "play") {
      const q = project(v, this.toy.x, this.toy.y, .8);
      toy.style.transform = `translate3d(${((q.left * s.w) / 100).toFixed(1)}px,${((q.top * s.h) / 100).toFixed(1)}px,0) rotate(${clamp(-this.toy.vx * 4, -38, 38).toFixed(1)}deg)`;
    }
  }
}

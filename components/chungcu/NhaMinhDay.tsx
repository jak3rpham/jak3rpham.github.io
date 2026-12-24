"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./NhaMinh.module.css";

const ART = "/images/nha-minh/home";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The sample day uses the medicines, times and buttons in the app's own screens.
const DAY = [
  { t: "Morning", vi: "Sáng", hello: "Chào buổi sáng,", tag: "Sáng (sau ăn)", name: "Amlodipine 5mg", more: "Uống 1 viên", press: "Đã uống rồi", means: "I’ve taken it", done: "Đã uống", row: "Amlodipine 5mg", state: "Taken", news: "Dad took his morning pill.", pose: "drink", h: 210, m: 30 },
  { t: "Noon", vi: "Trưa", hello: "Chào buổi trưa,", tag: "Trưa", name: "Hôm nay bác khỏe không ạ?", more: "", press: "Báo con: ổn", means: "Tell the kids I’m fine", done: "Đã báo con", row: "A message from Dad", state: "He’s fine", news: "Dad says he’s fine.", pose: "wave", h: 360, m: 0 },
  { t: "Afternoon", vi: "Chiều", hello: "Chào buổi chiều,", tag: "17:00", name: "Đo huyết áp buổi chiều", more: "", press: "Ghi số đo", means: "Log my blood pressure", done: "Đã ghi", row: "Blood pressure", state: "Logged", news: "Dad logged his blood pressure.", pose: "cuff", h: 510, m: 0 },
  { t: "Evening", vi: "Tối", hello: "Chào buổi tối,", tag: "Tối (sau khi ăn)", name: "Atorvastatin 10mg", more: "Uống 1 viên", press: "Đã uống rồi", means: "I’ve taken it", done: "Đã uống", row: "Atorvastatin 10mg", state: "Taken", news: "Dad took his evening pill.", pose: "drink", h: 600, m: 0 },
] as const;

export function Day({ children, doorStyle }: { children: ReactNode; doorStyle: CSSProperties }) {
  const [now, setNow] = useState(0);
  const [done, setDone] = useState([false, false, false, false]);
  const [run, setRun] = useState(0);
  const phone = useRef<HTMLDivElement>(null), screen = useRef<HTMLDivElement>(null);
  const d = DAY[now], ok = done[now], next = DAY[now + 1];
  const show = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });

  const press = () => {
    if (ok) return;
    setDone(done.map((v, i) => v || i === now));
    setRun(run + 1);
    setTimeout(() => show(screen.current), calm() ? 0 : 500);
  };
  const go = (i: number, back = false) => {
    if (back && i === 0) setDone([false, false, false, false]);
    setNow(i);
    if (back) { phone.current?.querySelector("button")?.focus({ preventScroll: true }); show(phone.current); }
  };

  return <div className={s.day} data-time={d.t.toLowerCase()} data-done={ok || undefined}>
    <div className={s.skies} aria-hidden="true"><i /><i /><i /><b className={s.sun} /></div>
    <section id="hero" className={s.hero}>
      {children}
      <img className={s.roofL} src={`${ART}/roof-parents.svg`} width="760" height="250" alt="" />
      <img className={s.roofR} src={`${ART}/roof-flat.svg`} width="940" height="250" alt="" />
    </section>

    <section id="checkin" className={s.homes} style={doorStyle} aria-label="A sample day in both homes">
      <div className={s.clockbar}>
        <p>A sample day with Ba Mười. Nothing is saved or sent.</p>
        <div role="group" aria-label="Time of day">{DAY.map((x, i) => <button key={x.t} type="button" aria-pressed={i === now} onClick={() => go(i)}>{x.t}</button>)}</div>
      </div>
      <div className={s.row}>
        <div className={`${s.left} ${s.live}`}>
          <div className={s.scenery} role="img" aria-label="Dad in his armchair in the parents’ living room">
            <img className={s.art} src={`${ART}/parents.svg`} width="760" height="740" alt="" fetchPriority="high" />
            <span className={s.fan} aria-hidden="true"><img src={`${ART}/fan.svg`} width="120" height="120" alt="" /></span>
            <span className={s.hands} aria-hidden="true"><i style={{ rotate: `${d.h}deg` }} /><i style={{ rotate: `${d.m * 6 + now * 360}deg` }} /></span>
            {["rest", "drink", "wave", "cuff"].map(p => <img key={p} className={s.pose} data-on={p === (ok ? d.pose : "rest") || undefined} src={`${ART}/dad-${p}.svg`} width="760" height="740" alt="" />)}
            <span className={s.dusk} aria-hidden="true" />
          </div>
          <div ref={phone} className={s.app} lang="vi">
            <p className={s.hello}>{d.hello}<b>Ba Mười</b></p>
            <ol className={s.dots}>{DAY.map((x, i) => <li key={x.vi} data-on={i === now || undefined} data-done={done[i] || undefined}>{x.vi}</li>)}</ol>
            <div className={s.dose}>
              <span>{d.tag}</span>
              <Icon kind={d.pose} />
              <b>{d.name}</b>
              {d.more && <p>{d.more}</p>}
              <button type="button" className={s.take} aria-disabled={ok || undefined} onClick={press}>{ok ? `✓ ${d.done}` : d.press}</button>
            </div>
            <p className={s.means} lang="en">{d.means}</p>
          </div>
        </div>
        <div className={s.alley} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 34C30 56 70 52 100 26" />{run > 0 && <path key={run} className={s.pulse} d="M0 34C30 56 70 52 100 26" />}</svg>
        </div>
        <div className={`${s.right} ${s.live}`}>
          <div className={s.scenery} role="img" aria-label="Their daughter at her desk in her flat">
            <img className={s.art} src={`${ART}/flat.svg`} width="940" height="740" alt="" fetchPriority="high" />
            <img className={s.pose} data-on={!ok || undefined} src={`${ART}/daughter.svg`} width="940" height="740" alt="" />
            <img className={s.pose} data-on={ok || undefined} src={`${ART}/daughter-wave.svg`} width="940" height="740" alt="" />
            <span className={s.dusk} aria-hidden="true" />
            <img className={s.lights} src={`${ART}/flat-lights.svg`} width="940" height="740" alt="" />
          </div>
          <div ref={screen} className={s.monitor}>
            <h2>Dad’s day</h2>
            <ul>{DAY.map((x, i) => <li key={x.t} data-on={i === now || undefined} data-done={done[i] || undefined}><b>{x.t}</b><span>{x.row}</span><em>{done[i] ? x.state : "Not yet"}</em></li>)}</ul>
            <div className={s.foot}>
              <p role="status">{ok && <span key={now}>{d.news}</span>}</p>
              {!ok && <p className={s.hint}>Press the button on Dad’s phone.</p>}
              {ok && <button type="button" onClick={() => go(next ? now + 1 : 0, true)}>{next ? `Next: ${next.t.toLowerCase()}` : "Start again"}</button>}
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>;
}

function Icon({ kind }: { kind: string }) {
  return <svg className={s.icon} viewBox="0 0 80 80" aria-hidden="true">
    {kind === "drink" && <g transform="rotate(-35 40 40)"><path d="M40 27H25a13 13 0 0 0 0 26h15z" fill="#ff6b4b" /><path d="M40 27h15a13 13 0 0 1 0 26H40z" fill="#dfe5ee" /></g>}
    {kind === "wave" && <path d="M40 64C12 46 12 18 28 18q8 0 12 8 4-8 12-8c16 0 16 28-12 46z" fill="#e8413f" />}
    {kind === "cuff" && <><rect x="14" y="20" width="52" height="42" rx="8" fill="#43527a" /><rect x="21" y="27" width="28" height="28" rx="3" fill="#bfe3d2" /><path d="M24 42h6l4-9 5 16 4-7h4" fill="none" stroke="#1b2136" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /><circle cx="57" cy="34" r="4" fill="#ff6b4b" /><circle cx="57" cy="47" r="4" fill="#c9d0dc" /></>}
  </svg>;
}

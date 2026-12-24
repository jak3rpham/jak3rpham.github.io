import s from "./Scenes.module.css";

export function Accuracy() {
  return <section id="accuracy" className={s.accuracy} aria-labelledby="accuracy-title">
    <img className={s.starmap} src="/images/messtar/sky/starmap.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" draggable={false} />
    <div className={s.trueMoon}><img src="/images/messtar/sky/full-moon.webp" alt="Engraving of a full moon with a thin line across it" width="256" height="259" loading="lazy" decoding="async" draggable={false} /><i aria-hidden="true" /></div>
    <div className={s.nasa}>
      <h2 id="accuracy-title">Checked against NASA data</h2>
      <p>The largest error in 130 positions was 16.5 arcseconds. The line on the Moon shows it to scale.</p>
    </div>
  </section>;
}

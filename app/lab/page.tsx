import { Archivo, Bungee, Dela_Gothic_One, Host_Grotesk } from "next/font/google";
import s from "./lab.module.css";
const text = Archivo({ subsets: ["latin", "vietnamese"], variable: "--f-text" });
const a = Dela_Gothic_One({ subsets: ["latin"], weight: "400" });
const b = Bungee({ subsets: ["latin"], weight: "400" });
const c = Host_Grotesk({ subsets: ["latin"], weight: "800" });
const d = Archivo({ subsets: ["latin"], weight: "800" });

const OPTIONS = [
  { href: "/lab/noir", img: "noir", name: "A. Noir", face: a.className, fonts: "Dela Gothic One, Courier Prime", colors: ["#0c0c0c", "#f3f3f1", "#d8261c"],
    idea: "Trang web là một cuốn truyện tranh. Ảnh dự án được in chấm mực, rê chuột vào thì hiện màu thật. Nửa sau chuyển sang đêm cho phần phim.",
    system: "Góc vuông, viền mực dày, khung cắt chéo, một màu đỏ.", good: "Ăn khớp với showreel noir, nối web, reel và phim Aru Otoko thành một thương hiệu.", cost: "Mỗi dự án mới cần xử lý thêm một ảnh in chấm (đã có script)." },
  { href: "/lab/chung-cu", img: "chung-cu", name: "B. Chung cư", face: b.className, fonts: "Bungee, Be Vietnam Pro", colors: ["#f0b93a", "#cf2a1f", "#1d6a55", "#fff3d6"],
    idea: "Mỗi dự án là một căn trong chung cư cũ Sài Gòn, có bảng hiệu riêng. Kéo xuống là đi từ sân thượng buổi sáng tới mặt đường buổi tối.",
    system: "Bo 4px, bảng hiệu, ban công, mái hiên. Nút thang máy là menu.", good: "Dễ nhớ nhất, rất Việt Nam, khó lẫn với portfolio khác.", cost: "Tính cách mạnh, có thể hơi vui với khách B2B. Trang dự án phải vẽ lại nhiều." },
  { href: "/lab/mat-ban", img: "mat-ban", name: "C. Mặt bàn", face: c.className, fonts: "Host Grotesk", colors: ["#dde2e6", "#14171b", "#ff5a1f"],
    idea: "Không cuộn trang. Mọi thứ nằm trên một mặt bàn lớn, kéo để đi, bấm vào món nào thì camera bay tới món đó.",
    system: "Bo 6px, ảnh thật có bóng đổ, một màu cam, bản đồ nhỏ ở góc.", good: "Tương tác nhiều nhất, thấy ngay bạn làm được nhiều loại việc.", cost: "Người vội có thể bỏ sót dự án. Trên điện thoại khó dùng hơn ba hướng kia." },
  { href: "/lab/muc-luc", img: "muc-luc", name: "D. Mục lục", face: d.className, fonts: "Archivo (độ rộng thay đổi)", colors: ["#f6f7f8", "#0c0d10", "#ff6aa6"],
    idea: "Toàn bộ dự án nằm gọn trong một màn hình. Mỗi dòng lộ một lát ảnh, rê vào thì mở ra.",
    system: "Góc vuông, chữ lớn, một màu hồng, không viền, không thẻ.", good: "Xem nhanh nhất, dễ thêm dự án, áp vào các trang còn lại dễ nhất.", cost: "Ít tính kể chuyện hơn A và B." },
];
export default function Lab() {
  return <main className={`${text.variable} ${s.page}`}>
    <h1>Bốn hướng thiết kế cho portfolio</h1>
    <p className={s.lead}>Cùng một nội dung thật, bốn hệ thiết kế khác nhau. Bấm vào ảnh để mở bản chạy được.</p>
    {OPTIONS.map(o => <section key={o.href}>
      <a className={s.shots} href={o.href} aria-label={`Mở hướng ${o.name}`}><img src={`/images/lab/preview/${o.img}-d.webp`} alt={`Màn hình đầu của hướng ${o.name} trên máy tính`} width={1440} height={900} /><img src={`/images/lab/preview/${o.img}-m.webp`} alt={`Hướng ${o.name} trên điện thoại`} width={390} height={844} /></a>
      <div className={s.info}><div><h2>{o.name}</h2><p>{o.idea}</p><a className={s.open} href={o.href}>Mở hướng {o.name[0]}</a></div>
        <div><p className={`${s.face} ${o.face}`}>Tatsuki 2026</p><ul aria-label="Bảng màu">{o.colors.map(k => <li key={k} style={{ background: k }} title={k} />)}</ul><p>{o.fonts}. {o.system}</p></div>
        <div><p><b>Được gì.</b> {o.good}</p><p><b>Đánh đổi.</b> {o.cost}</p></div></div>
    </section>)}
  </main>;
}

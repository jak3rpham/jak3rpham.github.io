export type Clip = {
  /** YouTube id, and the name of the stills in /images/video */
  id: string;
  title: string;
  time: string;
  note: string;
  frames: number;
  /** width / height of the picture, without the black bars baked into some files */
  ratio: number;
  /** YouTube id when it differs from id */
  yt?: string;
  top?: boolean;
  link?: { href: string; text: string };
};

export const REEL_CLIP: Clip = { id: "reel", title: "Reel 2026", time: "0:45", note: "", frames: 3, ratio: 1.778 };

export const GROUPS: { name: string; clips: Clip[] }[] = [
  { name: "Commercials", clips: [
    { id: "0HXLuL7nbKc", title: "MR. BROWN, Top 1 2023", time: "1:15", note: "Made for Business Challenge 2023. I did the full production, including the edit and voice-over.", frames: 3, ratio: 1.778, top: true },
    { id: "Nr8vCC5JWCQ", title: "ARISAQUA, Top 1 2024", time: "1:58", note: "Made for Business Challenge 2024. I did the full production, including the edit and voice-over.", frames: 3, ratio: 1.778, top: true },
    { id: "JTaEF48J9gY", title: "Young Lions 2022", time: "1:00", note: "Our Young Lions Vietnam entry. I did the full production, including camera and edit.", frames: 3, ratio: 2.199 },
    { id: "jzCHLv6p8v0", title: "Young Lions 2023", time: "1:00", note: "Our Young Lions Vietnam entry. I did the full production, including camera and edit.", frames: 3, ratio: 1.778 },
    { id: "H-hRNQuvgKs", title: "Marzipan", time: "0:39", note: "A student project at ISB. I did the full production, including the edit and voice-over.", frames: 2, ratio: 1.778 },
    { id: "tA-kRl8vCwo", title: "Bông Hồng Lai", time: "0:37", note: "A student project at ISB. I did the full production, including the edit and voice-over.", frames: 2, ratio: 1.778 },
    { id: "dtBw9qzY02s", title: "Thiên Long", time: "4:01", note: "A student project at ISB. I did the full production, including the edit and voice-over.", frames: 3, ratio: 1.778 },
    { id: "XCxPeS1HceY", title: "Girlz Only", time: "3:35", note: "A student project at ISB. I did the full production, including the edit and voice-over.", frames: 3, ratio: 1.778 },
    { id: "H90Xh4iIL3E", title: "Labor Report Course", time: "0:36", note: "Made for terra.", frames: 2, ratio: 1.778 },
  ] },
  { name: "Music videos and a short film", clips: [
    { id: "jg-vycQAOIE", title: "ISBe Yourself", time: "4:00", note: "ISB's 2023 theme song.", frames: 3, ratio: 1.778 },
    { id: "aru", title: "Aru Otoko", time: "0:33", note: "An AI music video I directed and edited.", frames: 2, ratio: 1.792, yt: "erqSvIsXUpI", link: { href: "/aru-otoko", text: "See how it was made" } },
    { id: "X0R0k4jnAkw", title: "Miền Đất Hứa", time: "3:34", note: "Lyric video for the stillsi. remix.", frames: 3, ratio: 2.192 },
    { id: "X3MfrXeryVk", title: "We Are The Future", time: "3:40", note: "ISB's 2022 theme song.", frames: 3, ratio: 2.162 },
    { id: "U9bid1AHQaU", title: "Chìm Show", time: "3:01", note: "A cover by L.O.M Music Club.", frames: 3, ratio: 2.238 },
    { id: "aS0Z0w9XWyg", title: "Until I Found You", time: "4:32", note: "A cover by L.O.M Music Club.", frames: 3, ratio: 2.177 },
    { id: "1cJGz4wwduA", title: "Sống Thay", time: "5:58", note: "A short film for Let's On Air 2023. I did the full production, including camera and edit.", frames: 3, ratio: 2.37 },
  ] },
  { name: "Campaigns and events", clips: [
    { id: "QX1FstV1GPY", title: "Hoa Niên Liên Khấu, teaser", time: "2:42", note: "Made for SRadio in 2023.", frames: 3, ratio: 1.778 },
    { id: "OEbzDYj6SGk", title: "Hoa Niên Liên Khấu, recap", time: "1:29", note: "Made for SRadio in 2023.", frames: 3, ratio: 1.778 },
    { id: "-W4JPxeYuNE", title: "1011MHz Insight", time: "5:18", note: "Made for L.O.M's 2025 music show.", frames: 4, ratio: 1.778 },
    { id: "DTece7Bf3y8", title: "Tết Tròn Tết Vuông", time: "10:22", note: "SRadio's Tết 2023 video.", frames: 4, ratio: 1.778 },
    { id: "6fZb1WFmKSs", title: "SRadio Birthday", time: "1:12", note: "Opening video for SRadio's 2022 birthday.", frames: 3, ratio: 1.778 },
    { id: "JYKFtF7afi0", title: "ISB Club Day", time: "2:16", note: "L.O.M at Club Day 2022.", frames: 3, ratio: 1.778 },
    { id: "TiNSxvp-dA8", title: "L.O.M Recruitment", time: "0:22", note: "Made for the 2023 teamwork round.", frames: 2, ratio: 1.778 },
    { id: "xp9RsUUwFbs", title: "Rhythm Workshop", time: "2:33", note: "Recap of L.O.M's 2023 workshop.", frames: 3, ratio: 1.778 },
  ] },
  { name: "Explainers", clips: [
    { id: "BWeBzuIDSRk", title: "Shadow Funnel", time: "13:14", note: "Made for Mona Media.", frames: 4, ratio: 1.778 },
    { id: "3xfFHWMzung", title: "Explainer on iPad", time: "5:18", note: "Made for Mona Media.", frames: 4, ratio: 1.778 },
    { id: "xfQZ9phraEs", title: "How to submit a labor report", time: "1:59", note: "Made for terra.", frames: 3, ratio: 1.778 },
    { id: "tUT2GXCuA8w", title: "Customer support", time: "6:10", note: "Made for terra.", frames: 4, ratio: 1.778 },
  ] },
  { name: "Shorts", clips: [
    { id: "YQxly3RNvck", title: "SRadio 1", time: "1:30", note: "", frames: 3, ratio: 0.561 },
    { id: "KibknqjTRSg", title: "SRadio 2", time: "1:12", note: "", frames: 3, ratio: 0.561 },
    { id: "81osIRiu5yA", title: "SRadio 3", time: "0:39", note: "", frames: 2, ratio: 0.561 },
    { id: "e02CAQ3S2r4", title: "SRadio 4", time: "1:10", note: "", frames: 2, ratio: 0.561 },
    { id: "4CKrgy6ArwE", title: "Duet Challenge", time: "1:39", note: "Made for L.O.M Music Club.", frames: 3, ratio: 0.561 },
    { id: "KOyE_1iteRg", title: "Labor reports for HR", time: "0:42", note: "Made for terra.", frames: 2, ratio: 0.561 },
    { id: "K89Ty9_t6q0", title: "Filing your own tax", time: "1:43", note: "Made for terra.", frames: 2, ratio: 0.561 },
    { id: "08Gda8NMtwU", title: "Dependents and tax", time: "1:22", note: "Made for terra.", frames: 2, ratio: 0.561 },
    { id: "sjlbdZN1WWE", title: "Tax form 05/QTT", time: "1:20", note: "Made for terra.", frames: 2, ratio: 0.561 },
  ] },
];

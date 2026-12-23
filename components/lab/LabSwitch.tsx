"use client";
import s from "./LabSwitch.module.css";

export const OPTIONS = [
  { key: "a", href: "/lab/noir", name: "Noir" },
  { key: "b", href: "/lab/chung-cu", name: "Chung cư" },
  { key: "c", href: "/lab/mat-ban", name: "Mặt bàn" },
  { key: "d", href: "/lab/muc-luc", name: "Mục lục" },
];

export function LabSwitch({ on }: { on: string }) {
  return <nav className={s.bar} aria-label="Design options">
    <a href="/lab">So sánh</a>
    {OPTIONS.map(o => <a key={o.key} href={o.href} aria-current={o.key === on ? "page" : undefined}>{o.key.toUpperCase()}<span> {o.name}</span></a>)}
  </nav>;
}

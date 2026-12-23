"use client";

import { type ReactNode } from "react";
import { InnerChrome } from "./InnerChrome";
import { usePathname } from "next/navigation";

/** Pages already moved to the one-style-per-page design. The rest keep the old chrome. */
const FRAMED = ["/", "/keypals", "/aru-otoko", "C:/Program Files/Git/bong-vespera", "C:/Program Files/Git/video", "C:/Program Files/Git/nha-minh", "C:/Program Files/Git/vitalite", "C:/Program Files/Git/messtar", "C:/Program Files/Git/terra", "C:/Program Files/Git/ielts-studio"];

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname().replace(/\.html$/, "").replace(/(.)\/$/, "$1").replace(/^\/index$/, "/");
  if (pathname.startsWith("/lab")) return <div id="content" tabIndex={-1}>{children}</div>;
  if (FRAMED.includes(pathname)) return <><a href="#content" className="skip-link">Skip to content</a>{children}</>;
  return <InnerChrome><div id="content" tabIndex={-1} className="case-detail">{children}</div></InnerChrome>;
}

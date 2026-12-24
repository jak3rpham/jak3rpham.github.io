"use client";

import { type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const InnerChrome = dynamic(() => import("./InnerChrome").then(m => m.InnerChrome));

/** Pages already moved to the one-style-per-page design. The rest keep the old chrome. */
const FRAMED = ["/", "/keypals", "/aru-otoko", "/bong-vespera", "/video", "/nha-minh", "/vitalite", "/messtar", "/terra", "/ielts-studio"];

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname().replace(/\.html$/, "").replace(/(.)\/$/, "$1").replace(/^\/index$/, "/");
  if (pathname.startsWith("/lab")) return <div id="content" tabIndex={-1}>{children}</div>;
  if (FRAMED.includes(pathname)) return <><a href="#content" className="skip-link">Skip to content</a>{children}</>;
  return <InnerChrome><div id="content" tabIndex={-1} className="case-detail">{children}</div></InnerChrome>;
}

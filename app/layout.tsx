import type { Metadata } from "next";
import f from "./fonts.module.css";
import { SITE_URL, PERSON } from "@/lib/site";
import { SiteChrome } from "@/components/SiteChrome";
import "./globals.css";


const TITLE = "Pham Ngoc Thanh (Tatsuki) · Growth, AI & Creative";
const DESCRIPTION =
  "Pham Ngoc Thanh (Tatsuki) brings strategy, AI and a creative eye together across growth, products and films. Selected work, from terra to AI-directed projects. Ho Chi Minh City.";

export const metadata: Metadata = {
  // every relative URL below (canonicals, og:image) resolves against this
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Pham Ngoc Thanh · Tatsuki",
    locale: "en_US",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32" },
      { url: "/favicon-16.png", sizes: "16x16" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: PERSON.name,
  alternateName: PERSON.alternateName,
  url: SITE_URL,
  image: `${SITE_URL}/images/hero-portrait.webp`,
  email: `mailto:${PERSON.email}`,
  telephone: PERSON.phone,
  jobTitle: "Growth marketer, AI orchestrator, creative producer",
  description: DESCRIPTION,
  knowsLanguage: ["vi", "en"],
  address: {
    "@type": "PostalAddress",
    addressLocality: PERSON.city,
    addressCountry: PERSON.country,
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "UEH International School of Business",
  },
  knowsAbout: [
    "Technical SEO",
    "Growth marketing",
    "Google Analytics 4",
    "Google Search Console",
    "Web development",
    "AI orchestration",
    "Video production",
  ],
  sameAs: PERSON.profiles,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={f.fonts}
    >
      <body>
        {/* Person graph: this is the page an "who is Pham Ngoc Thanh" query resolves to,
            so state the identity, the disciplines, and the contact points explicitly. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}

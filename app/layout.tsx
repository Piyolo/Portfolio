import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A0C0A",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://piolomangilog.dev"),
  title: {
    default: "Piolo V. Mangilog — Software Engineer",
    template: "%s — Piolo V. Mangilog",
  },
  description:
    "Portfolio of Piolo V. Mangilog — software engineer working across mobile, machine learning, and full-stack development.",
  keywords: [
    "Piolo Mangilog",
    "software engineer",
    "full-stack developer",
    "mobile developer",
    "machine learning",
    "Philippines",
  ],
  authors: [{ name: "Piolo V. Mangilog" }],
  openGraph: {
    type: "website",
    title: "Piolo V. Mangilog — Software Engineer",
    description:
      "Software engineer working across mobile, ML/CV, and full-stack development. BlindSpot, iSkolar, and systems built for real users.",
    siteName: "Piolo V. Mangilog",
    images: [{ url: "/profile.jpg", width: 800, height: 800, alt: "Piolo V. Mangilog" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Piolo V. Mangilog — Software Engineer",
    description:
      "Software engineer working across mobile, ML/CV, and full-stack development.",
    images: ["/profile.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Piolo V. Mangilog",
    jobTitle: "Software Engineer",
    email: "mailto:piolovenusmangilog@gmail.com",
    url: "https://piolomangilog.dev",
    sameAs: [
      "https://github.com/Piyolo",
      "https://linkedin.com/in/piolo-mangilog",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ibajay",
      addressRegion: "Aklan",
      addressCountry: "PH",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Aklan State University",
    },
  };

  return (
    <html lang="en" className={jetbrains.variable}>
      <body className="font-body bg-bg text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}

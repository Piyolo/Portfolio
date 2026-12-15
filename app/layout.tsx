import type { Metadata, Viewport } from "next";
import { Inter, Archivo_Black, Caveat, Space_Mono, Baloo_2 } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ResumeTab from "@/components/ResumeTab";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import SmoothScroll from "@/components/smooth/SmoothScroll";
import ScrapField from "@/components/collage/ScrapField";
import { GrainOverlay } from "@/components/collage/CollageKit";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const display = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-hand",
  display: "swap",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

// chunky rounded face reserved for the draggable skill stickers
const sticker = Baloo_2({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-sticker",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F7F1E5",
};

/* Runs before first paint so the saved theme never flashes the wrong page.
   Light is the default; only an explicit saved "dark" flips it. */
const themeInit = `try{if(localStorage.getItem("theme")==="dark"){document.documentElement.dataset.theme="dark"}}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL("https://piolomangilog.dev"),
  title: {
    default: "Piolo V. Mangilog — Software Engineer",
    template: "%s — Piolo V. Mangilog",
  },
  description:
    "Portfolio of Piolo V. Mangilog — AI-native software engineer working across agentic AI, automation, and full-stack development. MC - Supervisor, IbajayEats, and systems built for real users.",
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
      "AI-native software engineer working across agentic AI, automation, and full-stack development. MC - Supervisor, IbajayEats, AccVote, and systems built for real users.",
    siteName: "Piolo V. Mangilog",
    images: [{ url: "/profile.jpg", width: 800, height: 800, alt: "Piolo V. Mangilog" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Piolo V. Mangilog — Software Engineer",
    description:
      "AI-native software engineer working across agentic AI, automation, and full-stack development.",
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
    <html
      lang="en"
      className={`${inter.variable} ${display.variable} ${hand.variable} ${mono.variable} ${sticker.variable}`}
    >
      <body className="font-sans bg-paper text-ink antialiased">
        {/* no-flash theme init — must run before the body paints */}
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-paper"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <SmoothScroll />
          <ScrapField />
          <Nav />
          <ResumeTab />
          {children}
          <Footer />
        </ThemeProvider>
        <GrainOverlay />
      </body>
    </html>
  );
}

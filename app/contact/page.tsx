import type { Metadata } from "next";
import { Suspense } from "react";
import ContactHero from "@/components/contact/ContactHero";
import Channels from "@/components/contact/Channels";
import ContactForm from "@/components/contact/ContactForm";
import FreedomWall from "@/components/wall/FreedomWall";
import LookingFor from "@/components/contact/LookingFor";
import LocationBand from "@/components/contact/LocationBand";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Piolo Mangilog — AI-native software engineer working across agentic AI, automation, and full-stack development. Based in Ibajay, Aklan, Philippines.",
};

export default function ContactPage() {
  return (
    <main id="main" className="relative z-10">
      <ContactHero />
      <Channels />
      <ContactForm />
      {/* FreedomWall reads ?wall_admin= via useSearchParams, which Next
          requires to be inside a Suspense boundary for prerendering. */}
      <Suspense fallback={null}>
        <FreedomWall />
      </Suspense>
      <LookingFor />
      <LocationBand />
    </main>
  );
}

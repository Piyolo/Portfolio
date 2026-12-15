import type { Metadata } from "next";
import AboutLayout from "@/components/about/AboutLayout";
import Hero from "@/components/about/Hero";
import WhatIDo from "@/components/about/WhatIDo";
import SkillsBoard from "@/components/skills/SkillsBoard";

export const metadata: Metadata = {
  title: "What I do",
  description:
    "Piolo V. Mangilog — AI-native software engineer working across agentic AI, automation and full-stack development. The non-professional side: skills, achievements, and the stickers.",
};

/** Landing page — the "What I do" band. No professional portrait or ID badge
 * here; those live on the About me page. This is the playful side: the
 * paper-cut portrait, three capabilities, and the magnetic skill stickers. */
export default function WhatIDoPage() {
  return (
    <AboutLayout>
      <Hero />
      <WhatIDo />
      <SkillsBoard />
    </AboutLayout>
  );
}

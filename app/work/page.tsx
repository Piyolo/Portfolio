import type { Metadata } from "next";
import Scrapbook from "@/components/work/Scrapbook";
import SideProjects from "@/components/work/SideProjects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Seven shipped systems — a hometown food delivery marketplace, on-device ML for blind users, a government procurement platform and more — plus seven live side projects.",
};

export default function WorkPage() {
  return (
    <main id="main" className="relative z-10">
      <Scrapbook />
      <SideProjects />
    </main>
  );
}

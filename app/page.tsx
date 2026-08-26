import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import TechTicker from "@/components/TechTicker";
import About from "@/components/About";
import Skills from "@/components/Skills";
import WorkScenes from "@/components/work/WorkScenes";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import FixedScene from "@/components/three/FixedScene";
import SmoothScroll from "@/components/smooth/SmoothScroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <FixedScene />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <TechTicker />
        <About />
        <Skills />
        <WorkScenes />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

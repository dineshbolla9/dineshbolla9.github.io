import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Constellation from "@/components/Constellation";
import Products from "@/components/Products";
import Videos from "@/components/Videos";
import ArchitectureExplorer from "@/components/ArchitectureExplorer";
import Engineering from "@/components/Engineering";
import Timeline from "@/components/Timeline";
import GitHubLive from "@/components/GitHubLive";
import CvSection from "@/components/CvSection";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import { buildSnapshot } from "@/lib/github";

export default async function Page() {
  const snapshot = await buildSnapshot();
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Constellation />
        <Products />
        <Videos />
        <ArchitectureExplorer />
        <Engineering />
        <Timeline />
        <GitHubLive snapshot={snapshot} />
        <CvSection />
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}

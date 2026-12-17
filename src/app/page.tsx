import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { People, Reviews, ThePlace } from "@/components/site/sections";
import { Safety } from "@/components/site/safety";
import { Services } from "@/components/site/services";
import { WhySwitch } from "@/components/site/why-switch";
import { DayTimeline } from "@/components/site/day-timeline";
import { AskAI, BookVisit, FindUs, Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { buildSchema } from "@/content/schema";
import { Motion } from "@/components/motion/motion";
import { Marquee } from "@/components/motion/marquee";

export default function Home() {
  return (
    // One root, so a route change scrolls to its top and never to the footer.
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main id="main">
        <Hero />
        <WhySwitch />
        <Marquee />
        <ThePlace />
        <Services />
        <DayTimeline />
        <People />
        <Safety />
        <Reviews />
        <BookVisit />
        <AskAI />
        <FindUs />
      </main>
      <Footer />
      <MobileBar />
      <Motion />
    </div>
  );
}

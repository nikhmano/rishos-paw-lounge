import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { People, Reviews, Safety, Services, ThePlace } from "@/components/site/sections";
import { WhySwitch } from "@/components/site/why-switch";
import { DayTimeline } from "@/components/site/day-timeline";
import { AskAI, BookVisit, FindUs, Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { buildSchema } from "@/content/schema";
import { Loader } from "@/components/motion/loader";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Motion } from "@/components/motion/motion";
import { Marquee } from "@/components/motion/marquee";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()).replace(/</g, "\\u003c") }}
      />
      <Loader />
      <SmoothScroll />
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
        <Marquee tone="sun" />
        <BookVisit />
        <AskAI />
        <FindUs />
      </main>
      <Footer />
      <MobileBar />
      <Motion />
    </>
  );
}

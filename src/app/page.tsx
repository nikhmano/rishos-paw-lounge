import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { People, Reviews, ThePlace } from "@/components/site/sections";
import { Safety } from "@/components/site/safety";
import { Services } from "@/components/site/services";
import { WhySwitch } from "@/components/site/why-switch";
import { DayTimeline } from "@/components/site/day-timeline";
import { AskKuldeep, FindUs, Footer } from "@/components/site/closing";
import { Kuldeep } from "@/components/chat/kuldeep";
import { MobileBar } from "@/components/site/mobile-bar";
import { buildSchema } from "@/content/schema";
import { Motion } from "@/components/motion/motion";
import { Marquee } from "@/components/motion/marquee";
import { FestiveHero } from "@/components/festive/hero";
import { Nights } from "@/components/festive/nights";
import { NewYearsEve } from "@/components/festive/new-years-eve";
import { season } from "@/content/season";
import "./festive.css";

export default function Home() {
  return (
    // One root, so a route change scrolls to its top and never to the footer.
    <div className={season.on ? "festive" : undefined}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main id="main">
        {season.on ? <FestiveHero /> : <Hero />}
        {season.on && <Nights />}
        <WhySwitch />
        <Marquee />
        <ThePlace />
        <Services />
        <DayTimeline />
        <People />
        {season.on && <NewYearsEve />}
        <Safety />
        <Reviews />
        <AskKuldeep />
        <FindUs />
      </main>
      <Footer />
      <MobileBar />
      <Kuldeep />
      <Motion />
    </div>
  );
}

import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { NotACage, People, Reviews, Safety, Services, ThePlace } from "@/components/site/sections";
import { DayTimeline } from "@/components/site/day-timeline";
import { AskAI, BookVisit, FindUs, Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { buildSchema } from "@/content/schema";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main id="main">
        <Hero />
        <NotACage />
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
    </>
  );
}

import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/closing";
import { MobileBar } from "@/components/site/mobile-bar";
import { BreedFinder } from "@/components/breeds/breed-finder";
import { GuideCta } from "@/components/breeds/guide-cta";
import { breeds, breedHref } from "@/content/breeds";
import { business } from "@/content/site";

const title = "Know Your Pet: Dog & Cat Breed Care Guides | Risho's Paw Lounge";
const description =
  "Care guides for 11 dog and cat breeds, from Labradors and Indian Pariahs to Persian and Indie cats: diet, exercise, grooming, climate and common health issues.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/know-your-pet" },
  openGraph: { title, description, url: "/know-your-pet" },
};

export default function KnowYourPet() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Breed care guides",
    itemListElement: breeds.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${b.name} care guide`,
      url: `${business.url}${breedHref(b)}`,
    })),
  };
  return (
    // One root, so a route change scrolls to its top and never to the footer.
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list).replace(/</g, "\\u003c") }} />
      <Header />
      <main id="main">
        <section id="top" aria-labelledby="kyp-title" className="relative overflow-hidden bg-cream pt-28 pb-16 sm:pt-36 lg:pb-24">
          <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-sun/25 blur-3xl" />
          <div className="wrap relative">
            <p className="eyebrow text-navy">Pet care guides</p>
            <h1 id="kyp-title" className="mt-4 max-w-3xl text-[clamp(2.4rem,6vw,4.8rem)] leading-[0.98] font-medium tracking-[-0.02em] text-navy-deep [text-wrap:balance]">
              Know your pet. <em className="text-sun-deep italic">Every breed is different.</em>
            </h1>
            <p className="lede mt-5 max-w-xl">
              Explore guides covering diet, exercise, grooming, climate and common health considerations.
            </p>
            <div className="mt-10">
              <BreedFinder />
            </div>
          </div>
        </section>
        <GuideCta />
      </main>
      <Footer />
      <MobileBar />
    </div>
  );
}

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { business, whatsappLink } from "@/content/site";

/** The bridge from reading to visiting. */
export function GuideCta({ pet = "pet" }: { pet?: string }) {
  return (
    <section aria-labelledby="guide-cta-title" className="bg-cream pb-16 lg:pb-24">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-[28px] bg-navy px-6 py-10 text-white sm:px-12 sm:py-14">
          <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-24 size-80 rounded-full bg-sun/20 blur-3xl" />
          <p className="eyebrow text-sun">Care starts with understanding</p>
          <h2 id="guide-cta-title" className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.05] font-medium">
            Need experienced care for your {pet}?
          </h2>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/75">
            {business.name} provides boarding and day care designed around your pet&apos;s own routine. Come and see it,
            the visit is free.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/#book" className="btn btn-sun justify-center">
              Book a free visit
            </Link>
            <a
              href={whatsappLink(`Hi Risho's, I'd like to know about boarding for my ${pet}.`)}
              target="_blank"
              rel="noopener"
              className="btn btn-glass justify-center"
            >
              <MessageCircle className="size-4" aria-hidden />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

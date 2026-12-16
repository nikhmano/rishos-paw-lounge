import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { Wordmark } from "@/components/site/header";
import pool from "@/assets/photos/pool-and-lawn.webp";
import entrance from "@/assets/photos/entrance-lawn.webp";
import kennel from "@/assets/photos/kennel-hall.webp";
import { SectionPhoto } from "@/components/site/section-photo";
import { business, fullAddress, whatsappLink } from "@/content/site";
import { CopyPrompt } from "@/components/site/copy-prompt";

/* ---------- Book a visit ---------- */

const visitSteps = [
  ["Pick a time", "Any day, any hour. We're open for visits round the clock."],
  ["Get the price list", "It lands in your inbox the moment you book."],
  ["Walk around with your pet", "Fifteen minutes on the lawn, in the suites, at the pool. No obligation."],
];

export function BookVisit() {
  return (
    <section id="book" data-tone="dark" aria-labelledby="book-title" className="section on-photo on-navy text-white">
      <SectionPhoto src={pool} position="70% 60%" />
      {/* Phones: heading, form, then the steps. Desktop: heading and steps left, form right. */}
      <div className="wrap grid items-start gap-10 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-10">
        <div className="lg:col-span-5 lg:row-start-1">
          <p className="eyebrow text-sun">Free visit</p>
          <h2 id="book-title" className="mt-4 text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] font-medium">
            Come and see it first. The visit is on us.
          </h2>
        </div>
        <div className="on-light min-w-0 text-ink lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <BookingForm page="home" />
        </div>
        <div className="lg:col-span-5 lg:row-start-2">
          <ol className="space-y-7">
            {visitSteps.map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                <span className="flex size-10 items-center justify-center rounded-full bg-sun font-display text-[17px] font-semibold text-navy-deep">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[21px] font-medium">{title}</h3>
                  <p className="mt-1 text-[15.5px] leading-relaxed text-white/70">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-[15px] text-white/70">
            Rather talk to someone?{" "}
            <a href={`tel:${business.phoneE164}`} className="link-draw font-semibold text-white">
              Call {business.phoneDisplay}
            </a>{" "}
            or{" "}
            <a href={whatsappLink("Hi! I'd like to visit Risho's Paw Lounge.")} target="_blank" rel="noopener" className="link-draw font-semibold text-white">
              message us on WhatsApp
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Ask your favourite AI ---------- */

/** Official logos (LobeHub icons, MIT), shown as the assistants the prompt works in. */
const aiLogos = [
  { name: "ChatGPT", file: "openai" },
  { name: "Claude", file: "claude-color" },
  { name: "Gemini", file: "gemini-color" },
  { name: "Perplexity", file: "perplexity-color" },
  { name: "Grok", file: "grok" },
  { name: "Copilot", file: "copilot-color" },
  { name: "DeepSeek", file: "deepseek-color" },
  { name: "Meta AI", file: "meta-color" },
];

export function AskAI() {
  return (
    <section id="ask-ai" aria-labelledby="ask-title" className="section on-photo">
      <SectionPhoto src={entrance} position="50% 30%" />
      <div className="wrap flex flex-col items-center text-center">
        <p className="eyebrow text-navy">Questions</p>
        <h2 id="ask-title" className="h2 mt-4 max-w-3xl">
          Ask your favourite AI about us.
        </h2>
        <p className="lede mt-6 max-w-xl">
          Copy one prompt into ChatGPT, Claude, Gemini or any assistant. It answers like our front desk, from our real
          facts, and gives you our number for anything it doesn&apos;t know.
        </p>
        <ul className="mt-10 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-6" aria-label="Works with">
          {aiLogos.map((a) => (
            <li key={a.name} className="group flex w-[72px] flex-col items-center gap-2">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white shadow-[0_10px_24px_-14px_rgb(18_28_74/0.5)] ring-1 ring-navy/10 transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:-translate-y-1">
                {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG logos */}
                <img src={`/ai-logos/${a.file}.svg`} alt="" width={28} height={28} className="size-7" />
              </span>
              <span className="text-[12.5px] font-medium text-navy-deep/75">{a.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <CopyPrompt />
        </div>
      </div>
    </section>
  );
}

/* ---------- Find us ---------- */

export function FindUs() {
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(`Risho's Paw Lounge, ${fullAddress}`)}&output=embed`;
  return (
    <section id="find-us" aria-labelledby="find-title" className="section on-photo">
      <SectionPhoto src={kennel} position="50% 70%" />
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow text-navy">Find us</p>
          <h2 id="find-title" className="h2 mt-4">
            Doddabele, just off Kengeri.
          </h2>
          <address className="mt-8 space-y-5 text-[17px] not-italic leading-relaxed text-ink">
            <p className="flex gap-3">
              <MapPin className="mt-1 size-5 shrink-0 text-navy" aria-hidden />
              <span>{fullAddress}</span>
            </p>
            <p className="flex gap-3">
              <Phone className="mt-1 size-5 shrink-0 text-navy" aria-hidden />
              <span>
                <a href={`tel:${business.phoneE164}`} className="link-draw">{business.phoneDisplay}</a>
                <br />
                <a href="tel:+918050569662" className="link-draw">{business.phoneAltDisplay}</a>
              </span>
            </p>
            <p className="flex gap-3">
              <MessageCircle className="mt-1 size-5 shrink-0 text-navy" aria-hidden />
              <span>Open for visits 24 hours, every day</span>
            </p>
          </address>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="btn btn-navy">
              Get directions
            </a>
            <a href="#book" className="btn btn-ghost text-navy">
              Book a free visit
            </a>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl ring-1 ring-line lg:col-span-7">
          <iframe
            title="Map showing Risho's Paw Lounge in Doddabele, Bengaluru"
            src={embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block aspect-[4/3] w-full border-0 lg:aspect-auto lg:h-full lg:min-h-[460px]"
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

export function Footer() {
  return (
    <footer className="bg-navy-deep pt-16 pb-28 text-white/70 md:pb-12">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark invert />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed">
              Pet boarding and day care in Doddabele, Kengeri, Bengaluru. A pool, a lawn and a vet on site.
            </p>
          </div>
          <div className="text-[15px] md:col-span-4">
            <p className="font-semibold text-white">Visit</p>
            <p className="mt-3 leading-relaxed">{fullAddress}</p>
          </div>
          <div className="text-[15px] md:col-span-3">
            <p className="font-semibold text-white">Talk to us</p>
            <ul className="mt-3 space-y-2">
              <li><a className="link-draw" href={`tel:${business.phoneE164}`}>{business.phoneDisplay}</a></li>
              <li><a className="link-draw" href={whatsappLink("Hi Risho's!")} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a className="link-draw" href={business.instagram} target="_blank" rel="noopener">Instagram</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[13.5px] sm:flex-row">
          <p>© 2026 {business.name}</p>
          <a href="/privacy" className="link-draw">Privacy policy</a>
        </div>
      </div>
    </footer>
  );
}

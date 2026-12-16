import Link from "next/link";
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Navigation, Phone, Star } from "lucide-react";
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
  const tile =
    "group flex items-center gap-4 rounded-2xl bg-white/90 p-4 ring-1 ring-navy/10 shadow-[0_12px_28px_-20px_rgb(18_28_74/0.6)] backdrop-blur-sm transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-0.5";
  return (
    <section id="find-us" aria-labelledby="find-title" className="section on-photo lg:py-[clamp(3.5rem,9vh,8rem)]!">
      <SectionPhoto src={kennel} position="50% 70%" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow text-navy">Find us</p>
          <h2 id="find-title" className="h2 mt-4">
            Doddabele, just off Kengeri.
          </h2>

          <address className="mt-8 not-italic">
            <p className="flex gap-3 text-[17px] leading-relaxed text-navy-deep">
              <MapPin className="mt-1 size-5 shrink-0 text-sun-deep" aria-hidden />
              <span>{fullAddress}</span>
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-[13.5px] font-semibold text-navy-deep ring-1 ring-navy/10">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70 motion-reduce:animate-none" />
                <span className="relative size-2.5 rounded-full bg-emerald-500" />
              </span>
              Open for visits
            </span>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a href={`tel:${business.phoneE164}`} className={tile}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-sun">
                  <Phone className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold tracking-[0.14em] text-navy/55 uppercase">Call</span>
                  <span className="block font-semibold text-navy-deep tabular-nums">{business.phoneDisplay}</span>
                </span>
              </a>
              <a href={whatsappLink("Hi Risho's, I'd like to know more about boarding.")} target="_blank" rel="noopener" className={tile}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-white">
                  <MessageCircle className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold tracking-[0.14em] text-navy/55 uppercase">WhatsApp</span>
                  <span className="block font-semibold text-navy-deep">Message us</span>
                </span>
              </a>
            </div>
            <p className="mt-3 text-[14px] text-muted-ink">
              Or call <a href="tel:+918050569662" className="link-draw font-semibold text-navy-deep">{business.phoneAltDisplay}</a>
            </p>
          </address>

          <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="btn-gradient mt-7 justify-center">
            <Navigation className="size-4" aria-hidden />
            Get directions
          </a>
        </div>

        {/* The map, framed */}
        <div className="relative lg:col-span-7">
          <div className="overflow-hidden rounded-[28px] bg-white p-2 shadow-[0_30px_70px_-30px_rgb(18_28_74/0.6)] ring-1 ring-navy/10">
            <iframe
              title="Map showing Risho's Paw Lounge in Doddabele, Bengaluru"
              src={embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[4/3] w-full rounded-[22px] border-0 [filter:saturate(0.85)_contrast(1.02)] lg:aspect-[5/4]"
            />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold tracking-[0.16em] text-navy/55 uppercase">Close to</span>
            {business.nearbySocieties.map((n) => (
              <span key={n} className="rounded-full bg-white/85 px-3 py-1 text-[13px] font-medium text-navy-deep ring-1 ring-navy/10">
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

const IG = "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077";
const WA = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

const footerLinks = [
  { label: "The place", href: "/#the-place" },
  { label: "Services", href: "/#services" },
  { label: "A day here", href: "/#a-day-here" },
  { label: "Safety", href: "/#safety" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Know your pet", href: "/know-your-pet" },
  { label: "Find us", href: "/#find-us" },
];

export function Footer() {
  const social = "flex size-11 items-center justify-center rounded-full bg-white/[0.06] text-white ring-1 ring-white/10 transition-colors duration-200 hover:bg-sun hover:text-navy-deep";
  return (
    <footer className="relative overflow-hidden bg-navy-deep pt-20 pb-28 text-white/65 md:pb-12">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full bg-sun/10 blur-3xl" />
      <div className="wrap relative">
        {/* Last call */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-end">
          <p className="max-w-2xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.05] font-medium text-white">
            Come and see it for yourself. <span className="text-sun italic">The visit is free.</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/#book" className="btn btn-sun">Book a free visit</Link>
            <a href={`tel:${business.phoneE164}`} className="btn btn-ghost text-white">
              <Phone className="size-4" aria-hidden />
              Call us
            </a>
          </div>
        </div>

        <div className="grid gap-12 pt-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Wordmark invert />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed">
              Pet boarding and day care in Doddabele, Kengeri, Bengaluru. A pool, a lawn and a vet on site.
            </p>
            <a
              href={business.googleReviewsUrl}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-white/[0.06] py-2 pr-4 pl-2 text-[13.5px] text-white ring-1 ring-white/10 transition-colors hover:bg-white/10"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-white">
                <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden><path fill="#4285F4" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>
              </span>
              <span className="flex text-sun" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-current" strokeWidth={0} />)}
              </span>
              <span>
                <b className="font-semibold">{business.rating.value.toFixed(1)}</b> from {business.rating.count} reviews
              </span>
            </a>
            <div className="mt-6 flex gap-3">
              <a href={business.instagram} target="_blank" rel="noopener" aria-label="Instagram" className={social}>
                <svg viewBox="0 0 24 24" className="size-[18px] fill-current" aria-hidden><path d={IG} /></svg>
              </a>
              <a href={whatsappLink("Hi Risho's!")} target="_blank" rel="noopener" aria-label="WhatsApp" className={social}>
                <svg viewBox="0 0 24 24" className="size-[18px] fill-current" aria-hidden><path d={WA} /></svg>
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="text-[15px] lg:col-span-2 lg:col-start-6">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-white/40 uppercase">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {footerLinks.map((l) => (
                <li key={l.href}><Link className="link-draw hover:text-white" href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="text-[15px] lg:col-span-3">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-white/40 uppercase">Visit</p>
            <p className="mt-4 leading-relaxed">{fullAddress}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-white">
              <span className="size-2 rounded-full bg-emerald-400" aria-hidden />
              Open for visits
            </p>
            <p className="mt-4">
              <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-semibold text-sun">
                Get directions <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </p>
          </div>

          <div className="text-[15px] lg:col-span-2">
            <p className="text-[12px] font-semibold tracking-[0.18em] text-white/40 uppercase">Talk to us</p>
            <ul className="mt-4 space-y-2.5">
              <li><a className="link-draw hover:text-white tabular-nums" href={`tel:${business.phoneE164}`}>{business.phoneDisplay}</a></li>
              <li><a className="link-draw hover:text-white tabular-nums" href="tel:+918050569662">{business.phoneAltDisplay}</a></li>
              <li><a className="link-draw hover:text-white" href={whatsappLink("Hi Risho's!")} target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a className="link-draw hover:text-white" href={business.instagram} target="_blank" rel="noopener">Instagram</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[13.5px] sm:flex-row sm:items-center">
          <p>© 2026 {business.name}. Made with care in Bengaluru.</p>
          <div className="flex items-center gap-6">
            <a href="/privacy" className="link-draw hover:text-white">Privacy policy</a>
            <a href="#top" className="inline-flex items-center gap-1.5 hover:text-white">
              Back to top <ArrowUp className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
      {/* The name, huge and dim, cropped by the page's edge */}
      <div aria-hidden className="pointer-events-none mt-10 overflow-hidden lg:-mb-12 select-none">
        <p className="footer-mark font-display leading-[0.8] font-semibold tracking-[-0.045em] whitespace-nowrap">
          Risho&apos;s Paw Lounge
        </p>
      </div>
    </footer>
  );
}

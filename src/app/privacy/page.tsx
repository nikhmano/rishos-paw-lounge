import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/site/header";
import { business, fullAddress } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy policy | Risho's Paw Lounge",
  description: "How Risho's Paw Lounge uses the details you share when you book a visit.",
  alternates: { canonical: "/privacy" },
};

/*
 * Plain-language policy covering what this site actually collects.
 * TODO(client): have it reviewed against India's DPDP Act before launch.
 */
export default function Privacy() {
  return (
    <main className="wrap max-w-3xl py-12">
      <Link href="/" aria-label="Back to Risho's Paw Lounge home">
        <Wordmark />
      </Link>
      <h1 className="mt-14 text-[clamp(2.2rem,5vw,3.4rem)] leading-tight font-medium text-navy-deep">Privacy policy</h1>
      <div className="mt-8 space-y-6 text-[17px] leading-relaxed text-muted-ink [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-navy-deep [&_strong]:text-ink">
        <p>
          This page explains what {business.name} does with the details you give us on this website. In short: we use
          them to arrange your visit and look after your pet, and nothing else.
        </p>
        <h2>What we collect</h2>
        <p>
          When you book a visit: your name, email address and mobile number, your pet&apos;s name and type, and for
          dogs a rough weight. We also note which advert or link brought you to the site (for example a campaign
          name), and the visit time you choose.
        </p>
        <p>
          When you answer Kuldeep&apos;s questions on the home page: your name and mobile number, your pet&apos;s name,
          type, breed and weight, your dates, and anything we should know for the stay, such as medicines or vaccines
          due. If you type a question, it goes to Anthropic, whose Claude AI writes the answer. We keep your last
          question with your details so our team can follow up.
        </p>
        <h2>Why we use it</h2>
        <p>
          To confirm and arrange your visit, send you our price list, answer your questions on WhatsApp or by phone,
          and look after your pet if they stay with us. We don&apos;t sell your details or share them for anyone
          else&apos;s marketing.
        </p>
        <h2>Advertising and measurement</h2>
        <p>
          We use Meta (Facebook and Instagram) advertising tools to measure whether our ads lead to bookings. When you
          book, a scrambled (hashed) version of your email and phone number may be sent to Meta to match the booking
          to an ad. Meta can&apos;t read the original details from it.
        </p>
        <h2>Who handles it for us</h2>
        <p>
          Our booking records are stored with Convex, confirmation emails are sent through Resend, and the site is
          hosted on Vercel. They process the data only
          to provide those services to us.
        </p>
        <h2>How long we keep it</h2>
        <p>
          For as long as you&apos;re a customer, and up to two years after your last visit or stay, unless the law
          asks us to keep it longer.
        </p>
        <h2>Your choices</h2>
        <p>
          You can ask us to show, correct or delete your details at any time. Message us on WhatsApp at{" "}
          <strong>{business.phoneDisplay}</strong> or write to us at {fullAddress}.
        </p>
        <p className="text-[14px]">Last updated: December 2026</p>
      </div>
    </main>
  );
}

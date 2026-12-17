import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { api } from "../../../../convex/_generated/api";
import { convexServer, leadsSecret } from "@/lib/server/convex";
import { Wordmark } from "@/components/site/header";
import { business } from "@/content/site";
import { WelcomeForm } from "./welcome-form";

/*
 * The parent's details form. Reached only by the private link the team sends once a stay is booked.
 * Whatever they send shows on the pet's profile in the Lounge straight away.
 */

export const metadata: Metadata = {
  title: "Tell us about your pet | Risho's Paw Lounge",
  robots: { index: false, follow: false },
};

export default function WelcomePage({ params }: PageProps<"/welcome/[token]">) {
  return (
    <main className="min-h-dvh bg-cream text-navy-deep">
      <header className="mx-auto flex max-w-[680px] items-center px-5 pt-6 sm:px-8">
        <Wordmark />
      </header>
      <Suspense
        fallback={
          <p className="mx-auto max-w-[680px] px-5 py-16 text-[15px] text-navy/60 sm:px-8">
            Loading…
          </p>
        }
      >
        <Body params={params} />
      </Suspense>
    </main>
  );
}

async function Body({
  params,
}: {
  params: PageProps<"/welcome/[token]">["params"];
}) {
  await connection();
  const { token } = await params;
  const pet = /^[a-f0-9]{16,64}$/.test(token)
    ? await convexServer().query(api.welcome.byToken, {
        secret: leadsSecret(),
        token,
      })
    : null;

  if (!pet)
    return (
      <section className="mx-auto max-w-[680px] px-5 py-16 sm:px-8">
        <h1 className="font-display text-[34px] leading-tight font-semibold">
          This link has expired
        </h1>
        <p className="mt-3 text-[16px] text-navy/70">
          Please ask us for a new one on WhatsApp or call{" "}
          {business.phoneDisplay}.
        </p>
      </section>
    );

  return <WelcomeForm token={token} pet={pet} />;
}

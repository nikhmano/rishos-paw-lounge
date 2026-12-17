import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PawPrint } from "lucide-react";
import photo from "@/assets/photos/pool-and-lawn.webp";
import { loginConfigured, requireStaff } from "@/lib/server/staff";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: { absolute: "Sign in | Risho's Paw Lounge" } };
export const instant = false;

async function AlreadyIn() {
  await connection(); // per request, never prerendered
  if (await requireStaff()) redirect("/crm");
  return loginConfigured() ? null : (
    <p className="mb-5 rounded-lg border border-(--a-warn-line) bg-(--a-warn-bg) px-3 py-2 text-[12.5px] text-(--a-warn-ink)">
      Sign-in isn&apos;t set up on this server yet: add CRM_PASSWORD to the environment.
    </p>
  );
}

export default function SignInPage() {
  return (
    <main className="grid min-h-0 flex-1 touch-none grid-rows-[auto_1fr] overflow-hidden overscroll-none bg-(--a-bg) lg:touch-auto lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      {/* The place itself */}
      <div className="relative h-[clamp(96px,22dvh,240px)] overflow-hidden lg:h-auto">
        <Image
          src={photo}
          alt="The pool and lawn at Risho's Paw Lounge"
          fill
          priority
          quality={90}
          placeholder="blur"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="sign-in-photo object-cover object-[50%_60%]"
        />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.35)_45%,rgb(0_0_0/0.15)_100%)] lg:bg-[linear-gradient(to_right,rgb(0_0_0/0.1)_0%,rgb(0_0_0/0.25)_60%,#000_100%),linear-gradient(to_top,rgb(0_0_0/0.85)_0%,transparent_45%)]" />
        <div className="absolute inset-x-0 bottom-0 hidden p-10 lg:block">
          <p className="max-w-[16ch] text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
            Every guest, every booking, one place.
          </p>
          <p className="mt-4 text-[14px] text-white/60">Sanjeevini Farms, Doddabele · Kengeri</p>
        </div>
      </div>

      {/* The form */}
      <div className="flex items-start justify-center px-5 pt-4 pb-6 sm:px-10 lg:items-center lg:py-10">
        <div className="w-full max-w-[380px]">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-sun text-[#14204f] shadow-[0_0_40px_rgb(246_193_29/0.25)]">
            <PawPrint className="size-6" strokeWidth={2.4} aria-hidden />
          </span>
          <h1 className="mt-6 text-[30px] leading-tight font-semibold tracking-[-0.025em]">Sign in to the Lounge</h1>
          <p className="mt-2 mb-8 text-[14px] text-(--a-muted-2)">Pick your name and type the team password.</p>
          <Suspense fallback={null}>
            <AlreadyIn />
          </Suspense>
          <SignInForm />
        </div>
      </div>
    </main>
  );
}

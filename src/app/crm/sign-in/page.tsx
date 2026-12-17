import { Suspense } from "react";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PawPrint } from "lucide-react";
import wide from "@/assets/photos/pool-and-lawn.webp";
import tall from "@/assets/photos/pool-lawn-portrait.webp";
import { loginConfigured, requireStaff } from "@/lib/server/staff";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: { absolute: "Sign in | Risho's Paw Lounge" },
};
export const instant = false;

async function AlreadyIn() {
  await connection(); // per request, never prerendered
  if (await requireStaff()) redirect("/crm");
  return loginConfigured() ? null : (
    <p className="mb-5 rounded-lg border border-(--a-warn-line) bg-(--a-warn-bg) px-3 py-2 text-[12.5px] text-(--a-warn-ink)">
      Sign-in isn&apos;t set up on this server yet: add CRM_PASSWORD to the
      environment.
    </p>
  );
}

/** The pool and lawn: a portrait photo on phones (stays sharp full-screen), the wide one on laptops. */
function Backdrop() {
  const common = {
    alt: "",
    sizes: "100vw",
    quality: 90,
    priority: true,
  } as const;
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: wide });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: tall });
  return (
    <picture className="absolute inset-0">
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <source srcSet={mobile} />
      <img
        {...rest}
        alt=""
        className="sign-in-photo absolute inset-0 size-full object-cover object-[50%_65%] opacity-45 lg:object-[50%_60%]"
      />
    </picture>
  );
}

export default function SignInPage() {
  return (
    <main className="relative grid min-h-0 flex-1 touch-none overflow-hidden overscroll-none bg-black lg:touch-auto lg:grid-cols-[1.1fr_1fr]">
      {/* The place itself, behind everything, faded */}
      <Backdrop />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.15)_0%,rgb(0_0_0/0.55)_45%,rgb(0_0_0/0.9)_100%)] lg:bg-[linear-gradient(to_right,rgb(0_0_0/0.1)_0%,rgb(0_0_0/0.45)_55%,rgb(0_0_0/0.85)_100%)]"
      />

      <div className="relative hidden flex-col justify-end p-10 lg:flex">
        <p className="max-w-[16ch] text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
          Every guest, every booking, one place.
        </p>
        <p className="mt-4 text-[14px] text-white/60">
          Sanjeevini Farms, Doddabele · Kengeri
        </p>
      </div>

      {/* The form */}
      <div className="relative flex items-center justify-center px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 lg:py-10">
        <div className="w-full max-w-[380px]">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-sun text-[#14204f] shadow-[0_0_40px_rgb(246_193_29/0.25)]">
            <PawPrint className="size-6" strokeWidth={2.4} aria-hidden />
          </span>
          <h1 className="mt-6 text-[30px] leading-tight font-semibold tracking-[-0.025em]">
            Sign in to the Lounge
          </h1>
          <p className="mt-2 mb-8 text-[14px] text-white/60">
            Pick your name and type the team password.
          </p>
          <Suspense fallback={null}>
            <AlreadyIn />
          </Suspense>
          <SignInForm />
        </div>
      </div>
    </main>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PawPrint } from "lucide-react";
import wide from "@/assets/photos/pool-and-lawn.webp";
import tall from "@/assets/photos/pool-palms.webp";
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

/** The pool under the palms on phones (a portrait photo, sharp at full height), the pool and lawn on laptops. */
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
        className="sign-in-photo absolute inset-x-0 top-0 h-[72%] w-full object-cover object-[50%_40%] lg:inset-0 lg:h-full lg:object-[50%_60%]"
      />
    </picture>
  );
}

export default function SignInPage() {
  return (
    <main className="relative grid min-h-0 flex-1 touch-none overflow-hidden overscroll-none bg-black lg:touch-auto lg:grid-cols-[1.1fr_1fr]">
      <Backdrop />
      {/* Phone: the photo stays bright at the top and sinks into black behind the form.
          Laptop: bright on the left, black on the right where the form sits. */}
      <span
        aria-hidden
        className="absolute inset-0 transition-colors duration-200 [[data-kb]_&]:bg-black/80 [@media(max-height:500px)]:bg-black/80 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.35)_0%,transparent_18%,transparent_32%,rgb(0_0_0/0.7)_52%,#000_68%)] lg:bg-[linear-gradient(to_right,transparent_0%,rgb(0_0_0/0.15)_40%,rgb(0_0_0/0.8)_58%,#000_70%),linear-gradient(to_top,rgb(0_0_0/0.7)_0%,transparent_40%)]"
      />

      {/* The name, over the photo */}
      <div className="absolute top-[max(1rem,env(safe-area-inset-top))] left-5 z-10 flex transition-opacity duration-200 [[data-kb]_&]:pointer-events-none [[data-kb]_&]:opacity-0 [@media(max-height:500px)]:hidden items-center gap-2.5 rounded-full border border-white/15 bg-black/30 py-1.5 pr-4 pl-1.5 backdrop-blur-md sm:left-10">
        <span className="flex size-8 items-center justify-center rounded-full bg-sun text-[#14204f]">
          <PawPrint className="size-4" strokeWidth={2.4} aria-hidden />
        </span>
        <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-white">
          Risho&apos;s Paw Lounge
        </span>
      </div>

      <div className="relative hidden flex-col justify-end p-10 lg:flex">
        <p className="max-w-[16ch] text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
          Every guest, every booking, one place.
        </p>
        <p className="mt-4 text-[14px] text-white/70">
          Sanjeevini Farms, Doddabele · Kengeri
        </p>
      </div>

      {/* The form: at the bottom on a phone, where the thumb is; centred on a laptop */}
      <div className="relative flex translate-y-[calc(var(--kb,0px)*-1)] items-end justify-center px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out sm:px-10 lg:translate-y-0 lg:items-center lg:py-10">
        <div className="w-full max-w-[380px]">
          <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-white">
            Welcome back
          </h1>
          <p className="mt-1.5 mb-7 text-[14.5px] text-white/65">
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

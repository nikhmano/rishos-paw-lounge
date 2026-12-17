import type { Metadata } from "next";
import { ClerkProvider, UserButton } from "@clerk/nextjs";
import { clerkConfigured, crmDevBypass } from "@/lib/server/clerk-config";
import { Shell } from "@/components/crm/shell";

export const metadata: Metadata = {
  title: { default: "Leads | Risho's Paw Lounge", template: "%s | Risho's Paw Lounge" },
  robots: { index: false, follow: false },
};

export default function CrmLayout({ children }: LayoutProps<"/crm">) {
  if (!clerkConfigured) {
    if (!crmDevBypass) {
      return (
        <main className="wrap min-h-screen bg-cream py-24">
          <h1 className="text-3xl font-medium text-navy-deep">The CRM login isn&apos;t set up yet.</h1>
          <p className="mt-4 max-w-xl text-muted-ink">
            Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY and CRM_ALLOWED_EMAILS to the environment, then
            reload this page.
          </p>
        </main>
      );
    }
    return (
      <Shell
        banner={
          <p className="shrink-0 bg-sun px-5 py-1.5 text-center text-[12.5px] font-semibold text-navy-deep">
            Local preview: login is off because Clerk keys are not set.
          </p>
        }
      >
        {children}
      </Shell>
    );
  }
  return (
    <ClerkProvider signInUrl="/crm/sign-in" signInFallbackRedirectUrl="/crm">
      <Shell user={<UserButton />}>{children}</Shell>
    </ClerkProvider>
  );
}

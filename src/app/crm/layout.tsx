import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkConfigured, crmDevBypass } from "@/lib/server/clerk-config";

export const metadata: Metadata = {
  title: "Leads | Risho's Paw Lounge",
  robots: { index: false, follow: false },
};

export default function CrmLayout({ children }: LayoutProps<"/crm">) {
  if (!clerkConfigured) {
    return (
      <div className="min-h-screen bg-cream">
        {crmDevBypass ? (
          <>
            <p className="bg-sun px-5 py-2 text-center text-[13px] font-semibold text-navy-deep">
              Local preview: CRM login is off because Clerk keys are not set.
            </p>
            {children}
          </>
        ) : (
          <main className="wrap py-24">
            <h1 className="text-3xl font-medium text-navy-deep">The CRM login isn&apos;t set up yet.</h1>
            <p className="mt-4 max-w-xl text-muted-ink">
              Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY and CRM_ALLOWED_EMAILS to the environment, then
              reload this page.
            </p>
          </main>
        )}
      </div>
    );
  }
  return (
    <ClerkProvider signInUrl="/crm/sign-in" signInFallbackRedirectUrl="/crm">
      <div className="min-h-screen bg-cream">{children}</div>
    </ClerkProvider>
  );
}

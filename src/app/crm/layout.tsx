import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Shell } from "@/components/crm/shell";
import { requireStaff } from "@/lib/server/staff";

// Android: the page shrinks above the keyboard, so fields at the bottom stay in sight.
export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: { default: "Risho's Paw Lounge", template: "%s | Risho's Paw Lounge" },
  robots: { index: false, follow: false },
  manifest: "/crm/app.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Paw Lounge",
    statusBarStyle: "black-translucent",
  },
  icons: { apple: "/lounge-app/apple-180.png" },
};

/** The frame knows who is signed in (phone app for the team, laptop layout for Kuldeep and Nikhilesh). Each page still checks access itself. */
async function Frame({ children }: { children: React.ReactNode }) {
  await connection();
  const staff = await requireStaff();
  return (
    <Shell
      full={Boolean(staff?.full)}
      signedIn={Boolean(staff)}
      name={staff?.name}
    >
      {children}
    </Shell>
  );
}

export default function CrmLayout({ children }: LayoutProps<"/crm">) {
  return (
    <Suspense fallback={<div className="admin h-dvh bg-black" />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

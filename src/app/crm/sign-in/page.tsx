import { Suspense } from "react";
import { connection } from "next/server";
import { SignIn } from "@clerk/nextjs";
import { Wordmark } from "@/components/site/header";
import { clerkConfigured } from "@/lib/server/clerk-config";

export const instant = false;

async function SignInForm() {
  await connection(); // sign-in is per request, never prerendered
  if (!clerkConfigured) return null;
  return <SignIn routing="hash" forceRedirectUrl="/crm" />;
}

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-cream px-5 py-16">
      <Wordmark />
      <Suspense fallback={null}>
        <SignInForm />
      </Suspense>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useClerk } from "@clerk/nextjs";
import { LogOut } from "lucide-react";

const cls =
  "inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[12.5px] font-medium text-(--a-ink-2) transition-colors hover:bg-(--a-hover) hover:text-(--a-ink)";

function ClerkSignOut() {
  const { signOut } = useClerk();
  return (
    <button className={cls} onClick={() => signOut({ redirectUrl: "/crm/sign-in" })}>
      <LogOut className="size-3.5" aria-hidden /> Log out
    </button>
  );
}

/** Log out with Clerk; in the local preview (no Clerk) it just leaves for the website. */
export function SignOut({ clerk }: { clerk: boolean }) {
  if (clerk) return <ClerkSignOut />;
  return (
    <Link href="/" className={cls}>
      <LogOut className="size-3.5" aria-hidden /> Log out
    </Link>
  );
}

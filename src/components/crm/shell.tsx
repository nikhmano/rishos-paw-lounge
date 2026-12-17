"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarRange, PawPrint, Sun, Users } from "lucide-react";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

const NAV = [
  {
    group: "CRM",
    items: [{ href: "/crm", label: "Leads", icon: Users }],
  },
  {
    group: "Lounge",
    items: [
      { href: "/crm/lounge", label: "Today", icon: Sun },
      { href: "/crm/guests", label: "Guests", icon: PawPrint },
      { href: "/crm/bookings", label: "Bookings", icon: CalendarRange },
    ],
  },
];

/** App frame: a quiet sidebar on the left, the working area on the right. */
export function Shell({ children, user, banner }: { children: ReactNode; user?: ReactNode; banner?: ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/crm/sign-in")) return <>{children}</>;

  return (
    <div className="flex h-dvh flex-col bg-white font-sans text-[#1a1a1a] antialiased [&_:is(h1,h2,h3)]:font-sans [&_:is(h1,h2,h3)]:tracking-[-0.01em]">
      {banner}
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[232px] shrink-0 flex-col border-r border-[#ebebeb] bg-[#fbfbfa] md:flex">
          <div className="flex h-14 items-center gap-2.5 border-b border-[#ebebeb] px-4">
            <span className="flex size-7 items-center justify-center rounded-md bg-sun text-navy-deep">
              <PawPrint className="size-4" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="truncate text-[14px] font-semibold">Risho&apos;s Paw Lounge</span>
          </div>
          <nav className="flex-1 overflow-auto px-2.5 py-3" aria-label="App">
            {NAV.map((g) => (
              <div key={g.group} className="mb-4">
                <p className="px-2 pb-1.5 text-[11px] font-semibold tracking-wide text-[#9a9a9a] uppercase">{g.group}</p>
                {g.items.map((it) => {
                  const on = it.href === "/crm" ? path === "/crm" : path.startsWith(it.href);
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      className={cn(
                        "flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium transition-colors",
                        on ? "bg-[#efefed] text-[#1a1a1a]" : "text-[#5c5c5c] hover:bg-[#f3f3f1]",
                      )}
                    >
                      <it.icon className={cn("size-4", on ? "text-navy" : "text-[#8a8a8a]")} aria-hidden />
                      {it.label}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="flex items-center gap-2 border-t border-[#ebebeb] px-4 py-3 text-[12.5px] text-[#7a7a7a]">
            {user}
            <Link href="/" className="ml-auto hover:text-navy">
              Website
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Phone: the same links across the top */}
          <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#ebebeb] px-2 py-2 md:hidden" aria-label="App">
            {NAV.flatMap((g) => g.items).map((it) => {
              const on = it.href === "/crm" ? path === "/crm" : path.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-[13.5px] font-medium",
                    on ? "bg-[#efefed]" : "text-[#5c5c5c]",
                  )}
                >
                  <it.icon className="size-4" aria-hidden />
                  {it.label}
                </Link>
              );
            })}
          </nav>
          {children}
        </div>
      </div>
      <Toaster position="top-center" toastOptions={{ className: "text-[13px]" }} />
    </div>
  );
}


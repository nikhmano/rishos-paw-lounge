"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarRange, ChevronsUpDown, PawPrint, Sun, Users, type LucideIcon } from "lucide-react";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

type App = { id: string; name: string; icon: LucideIcon; items: { href: string; label: string; icon: LucideIcon }[] };

const APPS: App[] = [
  {
    id: "crm",
    name: "CRM",
    icon: Users,
    items: [{ href: "/crm/leads", label: "Leads", icon: Users }],
  },
  {
    id: "pets",
    name: "Pet management",
    icon: PawPrint,
    items: [
      { href: "/crm/lounge", label: "Today", icon: Sun },
      { href: "/crm/guests", label: "Guests", icon: PawPrint },
      { href: "/crm/bookings", label: "Bookings", icon: CalendarRange },
    ],
  },
];

/**
 * App frame. /crm is the front door (pick CRM or Pet management); inside an app,
 * a quiet sidebar shows only that app's screens, with a switcher back to the door.
 */
export function Shell({ children, user, banner }: { children: ReactNode; user?: ReactNode; banner?: ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/crm/sign-in")) return <>{children}</>;

  const app = APPS.find((a) => a.items.some((it) => path.startsWith(it.href)));

  return (
    <div className="admin flex h-dvh flex-col bg-(--a-bg) font-sans text-(--a-ink) antialiased [&_:is(h1,h2,h3)]:font-sans [&_:is(h1,h2,h3)]:tracking-[-0.01em]">
      {banner}
      {!app ? (
        <div className="relative flex min-h-0 flex-1 flex-col">
          {children}
          {user && <div className="absolute top-4 right-5">{user}</div>}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-[232px] shrink-0 flex-col border-r border-(--a-line) bg-(--a-panel) md:flex">
            <Link
              href="/crm"
              title="Switch app"
              className="group flex h-14 items-center gap-2.5 border-b border-(--a-line) px-3.5 hover:bg-(--a-hover)"
            >
              <span className="flex size-7 items-center justify-center rounded-md bg-sun text-[#14204f]">
                <app.icon className="size-4" strokeWidth={2.2} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] leading-tight font-semibold">{app.name}</span>
                <span className="block truncate text-[11.5px] leading-tight text-(--a-muted-2)">Risho&apos;s Paw Lounge</span>
              </span>
              <ChevronsUpDown className="size-3.5 text-(--a-faint) group-hover:text-(--a-ink-2)" aria-hidden />
            </Link>
            <nav className="flex-1 overflow-auto px-2.5 py-3" aria-label={app.name}>
              {app.items.map((it) => {
                const on = path.startsWith(it.href);
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium transition-colors",
                      on ? "bg-(--a-active) text-(--a-ink)" : "text-(--a-muted) hover:bg-(--a-hover)",
                    )}
                  >
                    <it.icon className={cn("size-4", on ? "text-navy" : "text-(--a-muted-2)")} aria-hidden />
                    {it.label}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-2 border-t border-(--a-line) px-4 py-3 text-[12.5px] text-(--a-muted-2)">
              {user}
              <Link href="/" className="ml-auto hover:text-navy">
                Website
              </Link>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* Phone: switcher and the app's screens across the top */}
            <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-(--a-line) px-2 py-2 md:hidden" aria-label={app.name}>
              <Link href="/crm" className="flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13.5px] font-semibold">
                {app.name}
                <ChevronsUpDown className="size-3.5 text-(--a-faint)" aria-hidden />
              </Link>
              <span className="my-2 w-px shrink-0 bg-(--a-line)" aria-hidden />
              {app.items.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-[13.5px] font-medium",
                    path.startsWith(it.href) ? "bg-(--a-active)" : "text-(--a-muted)",
                  )}
                >
                  <it.icon className="size-4" aria-hidden />
                  {it.label}
                </Link>
              ))}
            </nav>
            {children}
          </div>
        </div>
      )}
      <Toaster theme="dark" position="top-center" toastOptions={{ className: "text-[13px]" }} />
    </div>
  );
}

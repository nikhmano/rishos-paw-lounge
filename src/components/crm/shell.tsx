"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  CalendarRange,
  ChevronsUpDown,
  House,
  PawPrint,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { NotificationGate } from "./notification-gate";
import { InstallGate } from "./install-gate";

type App = {
  id: string;
  name: string;
  icon: LucideIcon;
  items: { href: string; label: string; icon: LucideIcon }[];
};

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

/** Bottom tabs on a phone: home, then every screen this person may open. */
function tabsFor(full: boolean) {
  return [
    { href: "/crm", label: "Home", icon: House },
    ...(full ? APPS[0].items : []),
    ...APPS[1].items,
  ];
}

function BottomTabs({
  path,
  full,
  className,
}: {
  path: string;
  full: boolean;
  className?: string;
}) {
  const tabs = tabsFor(full);
  return (
    <nav
      aria-label="Screens"
      className={cn(
        "shrink-0 border-t border-(--a-line) bg-(--a-bg)/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl",
        className,
      )}
    >
      <ul className="flex">
        {tabs.map((t) => {
          const on =
            t.href === "/crm" ? path === "/crm" : path.startsWith(t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  on ? "text-(--a-ink)" : "text-(--a-muted-2)",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    on && "bg-sun/15 text-sun",
                  )}
                >
                  <t.icon
                    className="size-[19px]"
                    strokeWidth={on ? 2.2 : 1.8}
                    aria-hidden
                  />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const ROOT =
  "admin flex h-dvh flex-col bg-(--a-bg) font-sans text-(--a-ink) antialiased [&_:is(h1,h2,h3)]:font-sans [&_:is(h1,h2,h3)]:tracking-[-0.01em]";
const toaster = (
  <Toaster
    theme="dark"
    position="top-center"
    toastOptions={{ className: "text-[13px]" }}
  />
);

/**
 * App frame, phone first.
 * - The team (everyone but Kuldeep and Nikhilesh): a phone app on every screen. On a laptop it
 *   stays a phone-width column in the middle, with its own bottom tabs.
 * - Kuldeep and Nikhilesh: the same phone app on a phone; on a laptop, a sidebar and full sheets.
 * Screens size themselves by the frame's width (container queries), not the window's.
 */
function ShellInner({
  children,
  full,
  signedIn,
  name = "",
}: {
  children: ReactNode;
  full: boolean;
  signedIn: boolean;
  name?: string;
}) {
  const path = usePathname();
  const signIn = path.startsWith("/crm/sign-in");
  const app = APPS.find((a) => a.items.some((it) => path.startsWith(it.href)));

  if (signIn || !signedIn)
    return (
      <div className={ROOT}>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {toaster}
      </div>
    );

  if (!full)
    return (
      <div
        className={cn(
          ROOT,
          "bg-[radial-gradient(60%_50%_at_50%_0%,#0e1530_0%,#000_70%)]",
        )}
      >
        {/* transform makes this column the box that fixed panels and toasts sit in */}
        <div className="mx-auto flex min-h-0 w-full max-w-[460px] flex-1 flex-col bg-(--a-bg) [transform:translateZ(0)] min-[480px]:border-x min-[480px]:border-(--a-line)">
          <NotificationGate name={name}>
            <div className="@container flex min-h-0 flex-1 flex-col">
              {children}
            </div>
            <BottomTabs path={path} full={false} />
          </NotificationGate>
          {toaster}
        </div>
      </div>
    );

  return (
    <div className={ROOT}>
      <NotificationGate name={name}>
        <div className="flex min-h-0 flex-1">
          {app && (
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
                  <span className="block truncate text-[13.5px] leading-tight font-semibold">
                    {app.name}
                  </span>
                  <span className="block truncate text-[11.5px] leading-tight text-(--a-muted-2)">
                    Risho&apos;s Paw Lounge
                  </span>
                </span>
                <ChevronsUpDown
                  className="size-3.5 text-(--a-faint) group-hover:text-(--a-ink-2)"
                  aria-hidden
                />
              </Link>
              <nav
                className="flex-1 overflow-auto px-2.5 py-3"
                aria-label={app.name}
              >
                {app.items.map((it) => {
                  const on = path.startsWith(it.href);
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      className={cn(
                        "flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium transition-colors",
                        on
                          ? "bg-(--a-active) text-(--a-ink)"
                          : "text-(--a-muted) hover:bg-(--a-hover)",
                      )}
                    >
                      <it.icon
                        className={cn(
                          "size-4",
                          on ? "text-navy" : "text-(--a-muted-2)",
                        )}
                        aria-hidden
                      />
                      {it.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="flex items-center gap-2 border-t border-(--a-line) px-4 py-3 text-[12.5px] text-(--a-muted-2)">
                <Link href="/" className="ml-auto hover:text-navy">
                  Website
                </Link>
              </div>
            </aside>
          )}
          <div className="@container flex min-w-0 flex-1 flex-col">
            {children}
          </div>
        </div>
        <BottomTabs path={path} full className="md:hidden" />
      </NotificationGate>
      {toaster}
    </div>
  );
}

/** First the install check (the app only runs from the installed Paw Lounge), then the frame. */
export function Shell(props: Parameters<typeof ShellInner>[0]) {
  return (
    <InstallGate frame={ROOT}>
      <ShellInner {...props} />
    </InstallGate>
  );
}

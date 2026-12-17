"use client";

import { NameScope } from "./access";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarRange,
  ChartColumn,
  ChevronsUpDown,
  House,
  PawPrint,
  Sun,
  Users,
  UserPlus,
  Contact,
  type LucideIcon,
} from "lucide-react";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { NotificationGate } from "./notification-gate";
import { InstallGate } from "./install-gate";
import { AddLead } from "@/app/crm/leads/add-lead";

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
  {
    id: "reports",
    name: "Reporting and analytics",
    icon: ChartColumn,
    items: [{ href: "/crm/reports", label: "Reports", icon: ChartColumn }],
  },
];

/**
 * Bottom tabs on a phone. Today and Bookings live on Home; "Add lead" opens the form in place
 * (Kuldeep and Nikhilesh only, as with the CRM).
 */
type TabItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  addLead?: boolean;
};
function tabsFor(full: boolean): TabItem[] {
  return [
    { href: "/crm", label: "Home", icon: House },
    ...(full
      ? [
          { href: "/crm/leads", label: "Leads", icon: Users },
          {
            href: "#add-lead",
            label: "Add lead",
            icon: UserPlus,
            addLead: true,
          },
        ]
      : []),
    { href: "/crm/guests", label: "Guests", icon: PawPrint },
    { href: "/crm/people", label: "People", icon: Contact },
  ];
}

/**
 * True while the person is scrolling down the screen, false once they scroll up or reach the top.
 * Screens scroll inside their own boxes, so this listens to every scroll on the page; side panels
 * and sideways rows (the filter chips) don't count.
 */
function useScrolledDown(path: string) {
  const [down, setDown] = useState(false);
  const [onPath, setOnPath] = useState(path);
  if (path !== onPath) {
    setOnPath(path);
    setDown(false);
  }
  useEffect(() => {
    const last = new WeakMap<EventTarget, number>();
    // Shrinking the bar gives the screen more room, which can nudge a short list's scroll back
    // up by itself; ignore "up" for a moment after shrinking so the bar doesn't bounce.
    let shrunkAt = 0;
    const onScroll = (e: Event) => {
      const el =
        e.target === document
          ? document.scrollingElement
          : (e.target as Element | null);
      if (!el || !(el instanceof Element) || el.closest("[role=dialog]"))
        return;
      const y = el.scrollTop;
      // A box seen for the first time started at the top.
      const before = last.get(el) ?? 0;
      last.set(el, y);
      if (el.scrollHeight - el.clientHeight < 80) return;
      if (y < 24) setDown(false);
      else if (y - before > 6) {
        shrunkAt = performance.now();
        setDown(true);
      } else if (before - y > 6 && performance.now() - shrunkAt > 450)
        setDown(false);
    };
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      document.removeEventListener("scroll", onScroll, { capture: true });
  }, []);
  return down;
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
  const small = useScrolledDown(path);
  return (
    <nav
      aria-label="Screens"
      data-small={small || undefined}
      className={cn(
        "group/tabs shrink-0 border-t border-(--a-line) bg-(--a-bg)/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl",
        className,
      )}
    >
      <ul className="flex">
        {tabs.map((t) => {
          const on =
            !t.addLead &&
            (t.href === "/crm" ? path === "/crm" : path.startsWith(t.href));
          const cls = cn(
            "flex h-16 w-full flex-col items-center justify-center text-[11px] font-medium transition-[height,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-small/tabs:h-10",
            on ? "text-(--a-ink)" : "text-(--a-muted-2)",
          );
          const inner = (
            <>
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
              {/* The label folds away while scrolling down, and returns on the way up. */}
              <span className="grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-small/tabs:grid-rows-[0fr] group-data-small/tabs:opacity-0">
                <span className="min-h-0 overflow-hidden pt-1 leading-tight">
                  {t.label}
                </span>
              </span>
            </>
          );
          return (
            <li key={t.href} className="flex-1">
              {t.addLead ? (
                <AddLead
                  trigger={(open) => (
                    <button type="button" onClick={open} className={cls}>
                      {inner}
                    </button>
                  )}
                />
              ) : (
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={cls}
                >
                  {inner}
                </Link>
              )}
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
                <span className="line-clamp-2 block min-w-0 flex-1 text-[13.5px] leading-tight font-semibold">
                  {app.name}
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
      <NameScope name={props.name ?? ""}>
        <ShellInner {...props} />
      </NameScope>
    </InstallGate>
  );
}

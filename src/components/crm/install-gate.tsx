"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  Download,
  EllipsisVertical,
  MonitorDown,
  Share,
  SquarePlus,
  Check,
  LoaderCircle,
} from "lucide-react";
import { Step } from "./notification-gate";

/* The browser offers its install prompt once, often before React is ready: keep it from the start. */
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
let saved: InstallPrompt | null = null;
const waiting = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    saved = e as InstallPrompt;
    waiting.forEach((f) => f());
  });
}

type Device = "iphone" | "android" | "mac-safari" | "desktop" | "other";

function device(): Device {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (
    /iPad|iPhone|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  )
    return "iphone";
  const chromium = /Chrome|Chromium|Edg\//.test(ua);
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !chromium)
    return "mac-safari";
  if (chromium) return "desktop";
  return "other";
}

/** Opened from the installed app (home screen, dock, app window), not a browser tab. */
export function runningAsApp() {
  return (
    ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"].some(
      (m) => window.matchMedia(`(display-mode: ${m})`).matches,
    ) || (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** For local testing only: `localStorage.setItem("rpl-dev-browser", "1")` lets a plain tab in under `next dev`. */
const devPass = () =>
  process.env.NODE_ENV === "development" &&
  localStorage.getItem("rpl-dev-browser") === "1";

const b = (t: string) => <b className="font-semibold text-(--a-ink)">{t}</b>;

/** Nobody uses the back office from a browser tab: install Paw Lounge, then open it from there. */
export function InstallGate({
  frame,
  children,
}: {
  frame: string;
  children: ReactNode;
}) {
  const [state, setState] = useState<"checking" | "app" | "browser">(
    "checking",
  );
  const [dev, setDev] = useState<Device>("other");
  const [canPrompt, setCanPrompt] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      setDev(device());
      setState(runningAsApp() || devPass() ? "app" : "browser");
      setCanPrompt(Boolean(saved));
    });
    const onPrompt = () => setCanPrompt(true);
    waiting.add(onPrompt);
    const onInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      live = false;
      waiting.delete(onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (state === "app") return <>{children}</>;
  if (state === "checking") return <div className={frame} />;

  const install = async () => {
    if (!saved) return;
    setInstalling(true);
    try {
      await saved.prompt();
      const { outcome } = await saved.userChoice;
      if (outcome === "accepted") setInstalled(true);
      saved = null;
      setCanPrompt(false);
    } finally {
      setInstalling(false);
    }
  };

  const phone = dev === "iphone" || dev === "android";

  return (
    <div className={frame}>
      <div className="flex min-h-0 flex-1 touch-none flex-col items-center overflow-hidden overscroll-none bg-[radial-gradient(70%_45%_at_50%_0%,rgb(246_193_29/0.14)_0%,transparent_70%)] px-6 justify-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-[400px]">
          <span className="relative mx-auto block size-20 overflow-hidden rounded-[22px] shadow-[0_0_60px_rgb(246_193_29/0.35)]">
            <Image
              src="/lounge-app/icon-192.png"
              alt="Paw Lounge app icon"
              fill
              sizes="80px"
              priority
            />
          </span>

          <h1 className="mt-6 text-center text-[24px] leading-tight font-semibold tracking-[-0.025em]">
            {installed
              ? "Installed. Now open it."
              : "Install the Paw Lounge app"}
          </h1>
          <p className="mx-auto mt-3 max-w-[34ch] text-center text-[15px] leading-relaxed text-(--a-muted)">
            {installed
              ? `Close this ${phone ? "tab" : "window"} and open Paw Lounge from your ${phone ? "home screen" : "apps"}. Sign in there.`
              : `The Lounge only opens inside the app, not in a browser tab. Add it to your ${phone ? "home screen" : "computer"} once, then always open it from there.`}
          </p>

          {installed ? (
            <p className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full bg-[#163222] px-4 py-2 text-[14px] font-medium text-[#7fe0a6]">
              <Check className="size-4" /> Paw Lounge is on your{" "}
              {phone ? "phone" : "computer"}
            </p>
          ) : (
            <>
              {canPrompt && (
                <button
                  onClick={install}
                  disabled={installing}
                  className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-sun text-[16px] font-semibold text-[#14204f] transition-transform active:scale-[0.98] disabled:opacity-70"
                >
                  {installing ? (
                    <LoaderCircle className="size-5 animate-spin" />
                  ) : (
                    <Download className="size-5" />
                  )}
                  Install Paw Lounge
                </button>
              )}

              <p
                className={
                  canPrompt
                    ? "mt-6 mb-3 text-center text-[13px] text-(--a-muted-2)"
                    : "mt-7 mb-3 text-center text-[13px] text-(--a-muted-2)"
                }
              >
                {canPrompt
                  ? "Or do it by hand:"
                  : dev === "iphone"
                    ? "In Safari:"
                    : dev === "android"
                      ? "In Chrome:"
                      : "On this computer:"}
              </p>
              <ol className="space-y-2.5">
                {dev === "iphone" && (
                  <>
                    <Step n={1} icon={<Share className="size-[18px]" />}>
                      Tap {b("Share")} at the bottom of the screen
                    </Step>
                    <Step n={2} icon={<SquarePlus className="size-[18px]" />}>
                      Choose {b("Add to Home Screen")}, then {b("Add")}
                    </Step>
                    <Step n={3}>
                      Open {b("Paw Lounge")} from your home screen
                    </Step>
                  </>
                )}
                {dev === "android" && (
                  <>
                    <Step
                      n={1}
                      icon={<EllipsisVertical className="size-[18px]" />}
                    >
                      Tap the {b("⋮")} menu at the top right
                    </Step>
                    <Step n={2} icon={<SquarePlus className="size-[18px]" />}>
                      Choose {b("Install app")} or {b("Add to Home screen")}
                    </Step>
                    <Step n={3}>
                      Open {b("Paw Lounge")} from your home screen
                    </Step>
                  </>
                )}
                {dev === "mac-safari" && (
                  <>
                    <Step n={1}>In the menu bar, open {b("File")}</Step>
                    <Step n={2} icon={<MonitorDown className="size-[18px]" />}>
                      Choose {b("Add to Dock")}, then {b("Add")}
                    </Step>
                    <Step n={3}>Open {b("Paw Lounge")} from the Dock</Step>
                  </>
                )}
                {dev === "desktop" && (
                  <>
                    <Step n={1} icon={<MonitorDown className="size-[18px]" />}>
                      Click the {b("install")} icon at the right end of the
                      address bar
                    </Step>
                    <Step n={2}>Choose {b("Install")}</Step>
                    <Step n={3}>Open {b("Paw Lounge")} from your apps</Step>
                  </>
                )}
                {dev === "other" && (
                  <Step n={1}>
                    Open this page in {b("Chrome")} or {b("Safari")}, then
                    install it from there
                  </Step>
                )}
              </ol>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

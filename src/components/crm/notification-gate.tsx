"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  BellRing,
  BellOff,
  Share,
  SquarePlus,
  RotateCw,
  LoaderCircle,
} from "lucide-react";

type State =
  "checking" | "granted" | "ask" | "denied" | "install" | "unsupported";

const isIOS = () =>
  !/Android/i.test(navigator.userAgent) &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

function read(): State {
  const supported = "Notification" in window && "serviceWorker" in navigator;
  // iPhones only offer notifications to the app once it's on the home screen.
  if (isIOS() && !isInstalled()) return "install";
  if (!supported) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  return "ask";
}

async function registerWorker() {
  try {
    await navigator.serviceWorker.register("/lounge-sw.js", { scope: "/crm" });
  } catch {
    /* the gate still opens; pushes just won't arrive until this works */
  }
}

/** Nobody gets into the back office with notifications off. */
export function NotificationGate({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  const [state, setState] = useState<State>("checking");
  const [asking, setAsking] = useState(false);

  const check = useCallback(() => setState(read()), []);

  useEffect(() => {
    // Read the browser's setting after mount (the server can't know it).
    let live = true;
    void Promise.resolve().then(() => live && check());
    // If someone switches notifications off while inside, lock the door again.
    let status: PermissionStatus | undefined;
    navigator.permissions
      ?.query({ name: "notifications" })
      .then((s) => {
        status = s;
        s.onchange = check;
      })
      .catch(() => {});
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      live = false;
      if (status) status.onchange = null;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [check]);

  useEffect(() => {
    if (state === "granted") void registerWorker();
  }, [state]);

  const turnOn = async () => {
    setAsking(true);
    try {
      await Notification.requestPermission();
    } finally {
      setAsking(false);
      check();
    }
  };

  if (state === "granted") return <>{children}</>;
  if (state === "checking") return <div className="flex-1 bg-(--a-bg)" />;

  return (
    <div className="flex min-h-0 flex-1 touch-none flex-col items-center overflow-hidden overscroll-none bg-[radial-gradient(70%_45%_at_50%_0%,rgb(246_193_29/0.14)_0%,transparent_70%)] px-6 justify-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-[400px]">
        <div className="relative mx-auto flex size-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-sun/15 [animation-duration:2.4s] motion-reduce:animate-none" />
          <span className="relative flex size-20 items-center justify-center rounded-[26px] bg-sun text-[#14204f] shadow-[0_0_60px_rgb(246_193_29/0.35)]">
            {state === "denied" || state === "unsupported" ? (
              <BellOff className="size-9" />
            ) : (
              <BellRing className="size-9" />
            )}
          </span>
        </div>

        <h1 className="mt-6 text-center text-[24px] leading-tight font-semibold tracking-[-0.025em]">
          {state === "install"
            ? `${name}, add the app first`
            : state === "denied"
              ? "Notifications are blocked"
              : `${name}, turn on notifications`}
        </h1>
        <p className="mx-auto mt-3 max-w-[34ch] text-center text-[15px] leading-relaxed text-(--a-muted)">
          {state === "install"
            ? "On iPhone, notifications only work from the app on your home screen. It takes ten seconds."
            : state === "unsupported"
              ? "This browser can't show notifications. Open this page in Chrome or Safari on your phone."
              : "New bookings, arrivals and anything a guest needs reach you here. The Lounge only opens once they are on."}
        </p>

        {state === "ask" && (
          <button
            onClick={turnOn}
            disabled={asking}
            className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-sun text-[16px] font-semibold text-[#14204f] transition-transform active:scale-[0.98] disabled:opacity-70"
          >
            {asking ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : (
              <BellRing className="size-5" />
            )}
            Turn on notifications
          </button>
        )}

        {state === "install" && (
          <ol className="mt-7 space-y-3">
            <Step n={1} icon={<Share className="size-[18px]" />}>
              Tap <b className="font-semibold text-(--a-ink)">Share</b> at the
              bottom of Safari
            </Step>
            <Step n={2} icon={<SquarePlus className="size-[18px]" />}>
              Choose{" "}
              <b className="font-semibold text-(--a-ink)">Add to Home Screen</b>
              , then Add
            </Step>
            <Step
              n={3}
              icon={
                <span className="relative block size-[22px] overflow-hidden rounded-[6px]">
                  <Image
                    src="/lounge-app/icon-192.png"
                    alt=""
                    fill
                    sizes="22px"
                  />
                </span>
              }
            >
              Open <b className="font-semibold text-(--a-ink)">Paw Lounge</b>{" "}
              from your home screen and sign in there
            </Step>
          </ol>
        )}

        {state === "denied" && (
          <>
            <ol className="mt-7 space-y-3">
              {isIOS() ? (
                <>
                  <Step n={1}>
                    Open the iPhone{" "}
                    <b className="font-semibold text-(--a-ink)">Settings</b> app
                  </Step>
                  <Step n={2}>
                    Tap{" "}
                    <b className="font-semibold text-(--a-ink)">
                      Notifications
                    </b>
                    , then{" "}
                    <b className="font-semibold text-(--a-ink)">Paw Lounge</b>
                  </Step>
                  <Step n={3}>
                    Switch on{" "}
                    <b className="font-semibold text-(--a-ink)">
                      Allow Notifications
                    </b>
                  </Step>
                </>
              ) : (
                <>
                  <Step n={1}>Tap the icon to the left of the web address</Step>
                  <Step n={2}>
                    Open{" "}
                    <b className="font-semibold text-(--a-ink)">Permissions</b>{" "}
                    or{" "}
                    <b className="font-semibold text-(--a-ink)">
                      Site settings
                    </b>
                  </Step>
                  <Step n={3}>
                    Set{" "}
                    <b className="font-semibold text-(--a-ink)">
                      Notifications
                    </b>{" "}
                    to Allow
                  </Step>
                </>
              )}
            </ol>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-sun text-[16px] font-semibold text-[#14204f] active:scale-[0.98]"
            >
              <RotateCw className="size-5" /> I&apos;ve turned them on
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Step({
  n,
  icon,
  children,
}: {
  n: number;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3.5 rounded-2xl border border-(--a-line) bg-(--a-panel) px-4 py-3 text-[14.5px] text-(--a-muted)">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(--a-active) text-[13px] font-semibold text-(--a-ink)">
        {n}
      </span>
      <span className="flex-1">{children}</span>
      {icon && <span className="text-(--a-muted-2)">{icon}</span>}
    </li>
  );
}

"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";
import { TEAM, initialsOf, type Member } from "@/components/crm/team";
import { cn } from "@/lib/utils";
import { signIn, type SignInState } from "./actions";

function Avatar({ m, size = 32 }: { m: Member; size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/[0.08] text-[13px] font-semibold tracking-[0.02em] text-white/80 ring-1 ring-white/15"
      style={{ width: size, height: size }}
    >
      {m.photo ? (
        <Image
          src={m.photo}
          alt=""
          fill
          sizes={`${size}px`}
          className="object-cover object-top"
        />
      ) : (
        initialsOf(m.name)
      )}
    </span>
  );
}

/** Name picker: a real listbox (arrow keys, Enter, Escape, type a letter to jump). */
function MemberPicker({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (id: string) => void;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useId();
  const picked = TEAM.find((m) => m.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) =>
      !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const choose = (i: number) => {
    onChange(TEAM[i].id);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setActive(
          Math.max(
            0,
            TEAM.findIndex((m) => m.id === value),
          ),
        );
        return setOpen(true);
      }
      setActive(
        (i) =>
          (i + (e.key === "ArrowDown" ? 1 : TEAM.length - 1)) % TEAM.length,
      );
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") setOpen(false);
    else if (/^[a-z]$/i.test(e.key)) {
      const i = TEAM.findIndex((m) =>
        m.name.toLowerCase().startsWith(e.key.toLowerCase()),
      );
      if (i < 0) return;
      if (open) setActive(i);
      else onChange(TEAM[i].id);
    }
  };

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={list}
        aria-activedescendant={open ? `${list}-${active}` : undefined}
        aria-label="Your name"
        aria-invalid={invalid || undefined}
        onClick={() => {
          setActive(
            Math.max(
              0,
              TEAM.findIndex((m) => m.id === value),
            ),
          );
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
        className={cn(
          "flex h-14 w-full items-center gap-3 rounded-xl border bg-black/45 px-3 text-left backdrop-blur-md transition-colors outline-none",
          open
            ? "border-sun/60"
            : invalid
              ? "border-(--a-danger)/60"
              : "border-white/12 hover:border-white/25",
          "focus-visible:border-sun/60 focus-visible:ring-4 focus-visible:ring-sun/10",
        )}
      >
        {picked ? (
          <>
            <Avatar m={picked} />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">
                {picked.name}
              </span>
              {picked.role && (
                <span className="block text-[12px] text-(--a-muted-2)">
                  {picked.role}
                </span>
              )}
            </span>
          </>
        ) : (
          <span className="flex-1 pl-1 text-[15px] text-(--a-muted-2)">
            Who&apos;s signing in?
          </span>
        )}
        <ChevronDown
          className={cn(
            "size-4 text-(--a-muted-2) transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {/* Phone: dim the screen behind the sheet; a tap on it closes */}
      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 starting:opacity-0 lg:hidden"
        />
      )}

      {/* Phone: a sheet from the bottom. Laptop: a panel under the field. */}
      <div
        className={cn(
          "z-40 border-white/10 bg-[#121212]/95 shadow-[0_-20px_60px_rgb(0_0_0/0.6)] backdrop-blur-xl",
          "fixed inset-x-0 bottom-0 rounded-t-[28px] border-t px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] starting:translate-y-full",
          "lg:absolute lg:inset-x-0 lg:top-[calc(100%+8px)] lg:bottom-auto lg:rounded-2xl lg:border lg:p-1.5 lg:shadow-[0_24px_60px_rgb(0_0_0/0.7)] lg:transition-[opacity,transform] lg:duration-150 lg:starting:translate-y-0 lg:starting:scale-[0.98] lg:starting:opacity-0",
          !open && "hidden",
        )}
      >
        <div className="lg:hidden">
          <span
            aria-hidden
            className="mx-auto block h-1 w-10 rounded-full bg-white/20"
          />
          <p className="px-3 pt-4 pb-2 text-[17px] font-semibold tracking-[-0.01em] text-white">
            Who&apos;s signing in?
          </p>
        </div>
        <ul id={list} role="listbox" aria-label="Team" className="space-y-0.5">
          {TEAM.map((m, i) => {
            const isPicked = m.id === value;
            return (
              <li
                key={m.id}
                id={`${list}-${i}`}
                role="option"
                aria-selected={isPicked}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-3.5 rounded-2xl px-3 py-2.5 transition-colors lg:gap-3 lg:rounded-xl lg:px-2.5 lg:py-2",
                  isPicked
                    ? "bg-sun/[0.09]"
                    : i === active && "lg:bg-white/[0.06]",
                  "active:bg-white/[0.08]",
                )}
              >
                <span className="lg:hidden">
                  <Avatar m={m} size={44} />
                </span>
                <span className="hidden lg:block">
                  <Avatar m={m} size={34} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[16px] font-medium lg:text-[14px]",
                      isPicked ? "text-sun" : "text-white",
                    )}
                  >
                    {m.name}
                  </span>
                  {m.role && (
                    <span className="block text-[13px] text-white/50 lg:text-[12px]">
                      {m.role}
                    </span>
                  )}
                </span>
                {isPicked && (
                  <span className="flex size-6 items-center justify-center rounded-full bg-sun text-[#14204f]">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/**
 * How much of the screen the on-screen keyboard covers, in px.
 * Android already shrinks the page (interactive-widget=resizes-content), so this reads 0 there;
 * on iPhone the keyboard sits over the page, so the form is lifted by this much (CSS var --kb).
 */
function useKeyboardInset() {
  useEffect(() => {
    const root = document.documentElement;
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const covered = window.innerHeight - vv.height - vv.offsetTop;
      root.style.setProperty(
        "--kb",
        `${covered > 80 ? Math.round(covered) : 0}px`,
      );
      // iPhone also pans the whole page up; keep it still so only the form moves.
      root.toggleAttribute("data-kb", covered > 80);
      if (covered > 80 && window.scrollY) window.scrollTo(0, 0);
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      root.style.removeProperty("--kb");
      root.removeAttribute("data-kb");
    };
  }, []);
}

export function SignInForm() {
  useKeyboardInset();
  const [state, action, pending] = useActionState<SignInState, FormData>(
    signIn,
    {},
  );
  const [member, setMember] = useState(state.member ?? "");
  const [show, setShow] = useState(false);
  const [tries, setTries] = useState(0);
  const pass = useRef<HTMLInputElement>(null);
  const err = state.error;

  return (
    <form
      action={action}
      onSubmit={() => setTries((t) => t + 1)}
      className={cn("space-y-3", err && !pending && "sign-in-shake")}
      key={err ? `e${tries}` : "form"}
    >
      <input type="hidden" name="member" value={member} />
      <MemberPicker
        value={member}
        onChange={(id) => {
          setMember(id);
          requestAnimationFrame(() => pass.current?.focus());
        }}
        invalid={err === "Pick your name first."}
      />

      <div className="relative">
        <input
          ref={pass}
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="Team password"
          aria-label="Team password"
          aria-invalid={err === "That password isn't right." || undefined}
          aria-describedby={err ? "sign-in-error" : undefined}
          className="h-14 w-full rounded-xl border border-white/12 bg-black/45 pr-12 pl-4 backdrop-blur-md text-[15px] transition-colors outline-none placeholder:text-(--a-muted-2) hover:border-(--a-muted-2)/50 focus:border-sun/60 focus:ring-4 focus:ring-sun/10 aria-invalid:border-(--a-danger)/60"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-(--a-muted-2) hover:text-(--a-ink)"
        >
          {show ? (
            <EyeOff className="size-[18px]" />
          ) : (
            <Eye className="size-[18px]" />
          )}
        </button>
      </div>

      <p
        id="sign-in-error"
        role="alert"
        className="min-h-5 text-[13px] text-(--a-danger)"
      >
        {err}
      </p>

      <button
        disabled={pending}
        className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-sun text-[15px] font-semibold text-[#14204f] transition-[transform,filter] hover:brightness-105 active:scale-[0.99] disabled:opacity-70"
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
        ) : (
          <>
            Sign in{" "}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </>
        )}
      </button>
    </form>
  );
}

"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, ChevronDown, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { TEAM, initialsOf, type Member } from "@/components/crm/team";
import { cn } from "@/lib/utils";
import { signIn, type SignInState } from "./actions";

function Avatar({ m, size = 32 }: { m: Member; size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--a-accent-soft) text-[12px] font-semibold text-navy ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      {m.photo ? <Image src={m.photo} alt="" fill sizes={`${size}px`} className="object-cover object-top" /> : initialsOf(m.name)}
    </span>
  );
}

/** Name picker: a real listbox (arrow keys, Enter, Escape, type a letter to jump). */
function MemberPicker({ value, onChange, invalid }: { value: string; onChange: (id: string) => void; invalid: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useId();
  const picked = TEAM.find((m) => m.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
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
        setActive(Math.max(0, TEAM.findIndex((m) => m.id === value)));
        return setOpen(true);
      }
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : TEAM.length - 1)) % TEAM.length);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") setOpen(false);
    else if (/^[a-z]$/i.test(e.key)) {
      const i = TEAM.findIndex((m) => m.name.toLowerCase().startsWith(e.key.toLowerCase()));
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
          setActive(Math.max(0, TEAM.findIndex((m) => m.id === value)));
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
        className={cn(
          "flex h-14 w-full items-center gap-3 rounded-xl border bg-black/45 px-3 text-left backdrop-blur-md transition-colors outline-none",
          open ? "border-sun/60" : invalid ? "border-(--a-danger)/60" : "border-white/12 hover:border-white/25",
          "focus-visible:border-sun/60 focus-visible:ring-4 focus-visible:ring-sun/10",
        )}
      >
        {picked ? (
          <>
            <Avatar m={picked} />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">{picked.name}</span>
              {picked.role && <span className="block text-[12px] text-(--a-muted-2)">{picked.role}</span>}
            </span>
          </>
        ) : (
          <span className="flex-1 pl-1 text-[15px] text-(--a-muted-2)">Who&apos;s signing in?</span>
        )}
        <ChevronDown className={cn("size-4 text-(--a-muted-2) transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      <ul
        id={list}
        role="listbox"
        aria-label="Team"
        className={cn(
          "absolute inset-x-0 top-[calc(100%+6px)] z-20 origin-top overflow-hidden rounded-xl border border-(--a-line) bg-(--a-panel) p-1.5 shadow-[0_24px_60px_rgb(0_0_0/0.7)] transition-[opacity,transform] duration-150",
          open ? "scale-100 opacity-100 starting:scale-[0.98] starting:opacity-0" : "hidden",
        )}
      >
        {TEAM.map((m, i) => (
          <li
            key={m.id}
            id={`${list}-${i}`}
            role="option"
            aria-selected={m.id === value}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(i)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2",
              i === active && "bg-(--a-hover)",
            )}
          >
            <Avatar m={m} size={30} />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-medium">{m.name}</span>
              {m.role && <span className="block text-[11.5px] text-(--a-muted-2)">{m.role}</span>}
            </span>
            {m.id === value && <Check className="size-4 text-sun" aria-hidden />}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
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
          {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      </div>

      <p id="sign-in-error" role="alert" className="min-h-5 text-[13px] text-(--a-danger)">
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
            Sign in <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </>
        )}
      </button>
    </form>
  );
}

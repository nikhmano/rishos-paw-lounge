"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, type ChangeEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowLeft, ArrowUp, Phone, X } from "lucide-react";
import { saveChat } from "@/app/actions/kuldeep";
import beagle from "@/assets/breeds/beagle.webp";
import germanShepherd from "@/assets/breeds/german-shepherd.webp";
import goldenRetriever from "@/assets/breeds/golden-retriever.webp";
import indianPariah from "@/assets/breeds/indian-pariah.webp";
import indieCat from "@/assets/breeds/indie-cat.webp";
import labradorRetriever from "@/assets/breeds/labrador-retriever.webp";
import pomeranian from "@/assets/breeds/pomeranian.webp";
import rottweiler from "@/assets/breeds/rottweiler.webp";
import shihTzu from "@/assets/breeds/shih-tzu.webp";
import siberianHusky from "@/assets/breeds/siberian-husky.webp";
import { GuestCard } from "@/components/chat/guest-card";
import { ASK_KULDEEP, OPEN_CHAT, openings, type Opening } from "@/components/chat/open-chat";
import type { ChatAnswer } from "@/app/api/chat/route";
import { MAX_CHARS, MAX_LINES, nextStep, progress, react, readField, stepFor, toDetails, typedOption, type Answers, type Field, type Step, type StepId } from "@/content/kuldeep-flow";
import { english, holdNumbers, voiceIn, type Phrase, type Voice, type Words } from "@/content/kuldeep-phrases";
import { business } from "@/content/site";
import { istToday } from "@/lib/slots";
import { captureAttribution, trackPixel } from "@/lib/track";
import { cn } from "@/lib/utils";

const photos: Record<string, StaticImageData> = {
  beagle, germanShepherd, goldenRetriever, indianPariah, indieCat, labradorRetriever, pomeranian, rottweiler, shihTzu, siberianHusky,
};

type Line = { who: "kuldeep" | "you"; text: string };
type Talk = { answers: Answers; lines: Line[] };
type Saving = "idle" | "saving" | "failed";

/** An unfinished chat, kept in this tab only, so a refresh carries on where they stopped. */
const KEPT = "kuldeep-2";
type Kept = { day: string; lang: string; open: boolean; talk: Talk; past: Talk[]; saved?: ReturnType<typeof toDetails> };

function readKept(): Kept | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? "null") as Kept | null;
    return kept?.day === istToday() ? kept : null; // yesterday's dates may no longer be on offer
  } catch {
    return null;
  }
}

const isComplete = (id: StepId) => id === "seeFirst" || id === "done";

/** The conversation as Claude reads it, starting with something the visitor said. */
function forClaude(lines: Line[], question: string) {
  const tail = lines.slice(1 - MAX_LINES);
  const first = tail.findIndex((l) => l.who === "you");
  return [...(first < 0 ? [] : tail.slice(first)), { who: "you", text: question } as Line].map((l) => ({
    role: l.who === "you" ? ("user" as const) : ("assistant" as const),
    content: l.text,
  }));
}

/** Down to the newest reply or question, but never so far that a long list of choices pushes it off the top. */
function toQuestion(log: HTMLElement | null) {
  const turn = log?.querySelector<HTMLElement>(".desk-reply, .desk-turn");
  if (log && turn) log.scrollTop = Math.min(log.scrollHeight, turn.offsetTop - log.offsetTop - 36);
}

/** Adds an answer: the question it belongs to, what they said, and Kuldeep's word on it. */
function answer(talk: Talk, set: Partial<Answers>, v: Voice, said?: string): Talk {
  const answers = { ...talk.answers, ...set };
  const lines = [...talk.lines];
  if (said) {
    if (lines.length || talk.answers.intent) lines.push({ who: "kuldeep", text: stepFor(nextStep(talk.answers), talk.answers, v).ask });
    lines.push({ who: "you", text: said });
  }
  const word = react(set, answers, v);
  if (word) lines.push({ who: "kuldeep", text: word });
  return { answers, lines };
}

/** Replies that have finished typing, so going back or reopening shows them whole. */
const typed = new WeakSet<Line>();

/** A reply typing itself out. Its full space is held from the start, so nothing below it moves. */
function Typing({ line }: { line: Line }) {
  // Whole letters, not code units: Hindi and Kannada vowel signs must stay with their consonant.
  const [letters] = useState(() => Array.from(new Intl.Segmenter().segment(line.text), (s) => s.segment));
  const [shown, setShown] = useState(() => (typed.has(line) || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? letters.length : 0));
  const done = shown >= letters.length;
  useEffect(() => {
    if (done) {
      typed.add(line);
      return;
    }
    // About 45 letters a second, quicker for long replies so none takes much over two seconds.
    const pace = Math.min(22, 2200 / letters.length);
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(t) {
      setShown(Math.min(letters.length, Math.max(0, Math.floor((t - began) / pace))));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [done, letters, line]);
  if (done) return line.text;
  return (
    <>
      <span className="sr-only">{line.text}</span>
      <span aria-hidden>
        {letters.slice(0, shown).join("")}
        <span className="desk-caret" />
        <span className="opacity-0">{letters.slice(shown).join("")}</span>
      </span>
    </>
  );
}

/**
 * Kuldeep's chat, the landing page's only way in. One question at a time, most of them a tap, and
 * a box at the bottom that takes an answer or a question at any point. Every link to #book opens it; a link's
 * data-ask picks where it starts (see `openings`). The questions live in kuldeep-flow.ts.
 */
export function Kuldeep() {
  const [open, setOpen] = useState(false);
  const [talk, setTalk] = useState<Talk>({ answers: {}, lines: [] });
  const [past, setPast] = useState<Talk[]>([]);
  const [saving, setSaving] = useState<Saving>("idle");
  const [bookedFor, setBookedFor] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [asking, setAsking] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ text: Phrase; question: string } | null>(null);
  const [voice, setVoice] = useState(english);
  const [holding, setHolding] = useState(false);
  const speaking = useRef(english);
  const wanted = useRef("en");
  const now = useRef(talk);
  const saved = useRef<ReturnType<typeof toDetails>>(undefined);
  const busy = useRef(false);
  const ready = useRef(false);
  const desk = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLHeadingElement>(null);

  const go = useCallback((next: Talk) => {
    now.current = next;
    setTalk(next);
  }, []);

  /** Switches every question and button to the language they type in. If that fails, English. */
  const speak = useCallback(async (lang: string) => {
    wanted.current = lang;
    const adopt = (words: Words) => {
      speaking.current = lang === "en" ? english : voiceIn(lang, words);
      setVoice(speaking.current);
    };
    if (lang === speaking.current.lang) return;
    if (lang === "en") {
      setHolding(false);
      return adopt({});
    }
    // The buttons wait for their words, but never for long.
    setHolding(true);
    const enough = window.setTimeout(() => setHolding(false), 5000);
    const words = await fetch(`/api/words?lang=${lang}`, { signal: AbortSignal.timeout(30_000) })
      .then((res) => (res.ok ? (res.json() as Promise<Words>) : null))
      .catch(() => null);
    window.clearTimeout(enough);
    if (wanted.current !== lang) return; // they have moved on to another language
    if (words) adopt(words);
    else {
      speaking.current = english;
      setVoice(english);
    }
    setHolding(false);
  }, []);

  /** Sends the lead once every question has its answer, and again only if something changed. */
  const save = useCallback(async () => {
    const { answers, lines } = now.current;
    const details = toDetails(answers);
    if (busy.current || !isComplete(nextStep(answers)) || JSON.stringify(details) === JSON.stringify(saved.current)) return;
    busy.current = true;
    setSaving("saving");
    const res = await saveChat({
      details,
      saved: saved.current,
      sourceUrl: window.location.href.slice(0, 600),
      attribution: captureAttribution(),
    }).catch(() => ({ ok: false, reason: "failed" }) as const);
    busy.current = false;
    if (res.ok) {
      saved.current = details;
      setSaving("idle");
      setPast([]); // it is with the team now, so there is nothing to step back into
      setBookedFor(details.visitDate && `${details.visitDate} ${details.visitHour}`);
      for (const e of res.events) trackPixel(e.name, { content_name: "Free visit" }, e.id);
    } else if (res.reason === "slot") {
      setSaving("idle");
      setPast([]);
      go({
        answers: { ...answers, visitDate: undefined, visitPart: undefined, visitHour: undefined },
        lines: [...lines, { who: "kuldeep", text: speaking.current.say("That time has just gone. Let's find another.") }],
      });
    } else setSaving("failed");
  }, [go]);

  const say = useCallback(
    (set: Partial<Answers>, said?: string) => {
      if (busy.current) return;
      const before = now.current;
      setProblem(null);
      setPast((p) => [...p, before]);
      go(answer(before, set, speaking.current, said));
      void save();
    },
    [go, save],
  );

  /** A question in their own words: the one thing Claude answers. */
  const ask = async (question: string) => {
    if (busy.current) return;
    busy.current = true;
    setProblem(null);
    setAsking(question);
    const before = now.current;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: forClaude(before.lines, question) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { language, reply, wants, petType, petName, breed } = (await res.json()) as ChatAnswer;
      const a = before.answers;
      void speak(language);
      setPast((p) => [...p, before]);
      go({
        // What they mentioned about their pet needn't be asked again. What they tapped stays.
        answers: {
          ...a,
          petType: a.petType ?? petType ?? undefined,
          petName: a.petName ?? petName ?? undefined,
          breed: a.breed ?? breed ?? undefined,
          asked: question,
          // "I need boarding next week" is an answer, not a question: straight on to the next step.
          ...(wants && !a.intent ? { intent: wants, topic: undefined } : { topic: "typed" as const }),
        },
        lines: [...before.lines, { who: "you", text: question }, { who: "kuldeep", text: holdNumbers(reply) }],
      });
    } catch (e) {
      setProblem({
        question,
        text:
          e instanceof Error && e.message === "429"
            ? "That's a lot of questions at once. Give it a minute, or call us."
            : "I couldn't answer that just now. Try again, or call us.",
      });
    } finally {
      busy.current = false;
      setAsking(null);
    }
  };

  const onAsked = useEffectEvent((question: string) => {
    setOpen(true);
    void ask(question);
  });
  useEffect(() => {
    const onAsk = (e: Event) => onAsked((e as CustomEvent<string>).detail);
    window.addEventListener(ASK_KULDEEP, onAsk);
    return () => window.removeEventListener(ASK_KULDEEP, onAsk);
  }, []);

  const back = () => {
    const before = past.at(-1);
    if (!before || busy.current) return;
    setPast(past.slice(0, -1));
    setSaving("idle");
    setProblem(null);
    go(before);
  };

  const show = useCallback(
    ({ set, said }: Opening) => {
      setOpen(true);
      const { answers } = now.current;
      // Pressing the same button twice carries on where they were.
      const fresh = (Object.keys(set) as (keyof Answers)[]).some((k) => answers[k] !== set[k]);
      if (fresh) say(set.intent ? { topic: undefined, ...set } : set, said && speaking.current.word(said));
    },
    [say],
  );

  useEffect(() => {
    captureAttribution();
    const onOpen = (e: Event) => show((e as CustomEvent<Opening>).detail);
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target instanceof Element)) return;
      const link = e.target.closest<HTMLAnchorElement>('a[href$="#book"]');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      show(openings[link.dataset.ask ?? "visit"] ?? openings.menu);
    };
    window.addEventListener(OPEN_CHAT, onOpen);
    // Capture phase: ahead of next/link, which would otherwise change the address.
    document.addEventListener("click", onClick, true);
    // Arriving from another page's "Book a free visit".
    const arrived = window.setTimeout(() => {
      const kept = ready.current ? null : readKept();
      ready.current = true;
      if (kept) {
        saved.current = kept.saved;
        go(kept.talk);
        setPast(kept.past);
        setOpen(kept.open);
        void speak(kept.lang);
        void save(); // in case the refresh cut a save short
      }
      if (window.location.hash === "#book") show(openings.menu);
    }, 0);
    return () => {
      window.removeEventListener(OPEN_CHAT, onOpen);
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(arrived);
    };
  }, [show, go, save, speak]);

  useEffect(() => {
    const el = desk.current;
    if (!open || !el) return;
    // A real modal: the browser holds focus inside, closes on Escape and gives focus back after.
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none"; // no pull-to-refresh on phones
    // Phones: fill exactly what the keyboard leaves free.
    const vv = window.visualViewport;
    const fit = () => {
      el.style.setProperty("--desk-h", `${vv!.height}px`);
      el.style.setProperty("--desk-top", `${vv!.offsetTop}px`);
      toQuestion(log.current);
    };
    if (vv) {
      fit();
      vv.addEventListener("resize", fit);
      vv.addEventListener("scroll", fit);
    }
    return () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      document.documentElement.style.overflow = "";
      document.documentElement.style.overscrollBehavior = "";
      el.close();
    };
  }, [open]);

  const { answers, lines } = talk;
  const id = nextStep(answers);
  const step = stepFor(id, answers, voice);
  const count = progress(answers);
  const t = voice.say;

  useEffect(() => {
    if (!open || leaving) return;
    toQuestion(log.current);
    // The button just pressed is gone, so keyboard and screen reader users move on to the new question.
    // The keyboard only comes up on a phone when typing is the only way to answer.
    const box = desk.current?.querySelector<HTMLElement>(".desk-input:enabled");
    const type = box && (box.dataset.alone || window.matchMedia("(pointer: fine)").matches);
    (type ? box : question.current)?.focus({ preventScroll: true });
  }, [open, leaving, talk, saving, asking, problem]);

  // Just answered something: the answer is the main thing on screen, and what to do next stays small.
  const replied = id === "topicDone" && !asking;
  const start = id === "intent" && lines.length === 0;
  const booked = !!bookedFor && bookedFor === `${answers.visitDate} ${answers.visitHour}`;
  // Nothing is called done until it is saved.
  const held = isComplete(id) && saving !== "idle";
  // Closing asks first, unless they haven't started or everything is already with the team.
  const close = () => {
    if (start || (id === "done" && !held)) setOpen(false);
    else setLeaving(true);
  };
  const escape = () => (leaving ? setLeaving(false) : close());
  const onEscape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    escape();
  });
  // Browsers don't always let a dialog's own cancel event be stopped, so the key is caught first.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => onEscape(e);
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open]);

  const unfinished = !start && !(id === "done" && !held);
  useEffect(() => {
    if (!ready.current) return;
    try {
      if (unfinished) sessionStorage.setItem(KEPT, JSON.stringify({ day: istToday(), lang: voice.lang, open, talk, past, saved: saved.current } satisfies Kept));
      else sessionStorage.removeItem(KEPT);
    } catch {
      // Private windows can refuse storage. The warning below still stands.
    }
  }, [unfinished, open, talk, past, saving, voice]);

  // Refreshing or leaving halfway: the browser asks first, in its own words. No site can block it outright.
  useEffect(() => {
    if (!open || !unfinished) return;
    let calling = 0;
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href^="tel:"]')) calling = e.timeStamp;
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (calling && e.timeStamp - calling < 1000) return; // a phone call isn't leaving
      e.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [open, unfinished]);

  return (
    <dialog
      ref={desk}
      aria-label="Kuldeep, AI assistant"
      lang={voice.lang}
      dir={/^(ar|fa|he|ps|sd|ug|ur|yi)$/.test(voice.lang) ? "rtl" : "ltr"}
      onCancel={(e) => {
        e.preventDefault();
        escape();
      }}
      onClose={() => {
        setOpen(false);
        setLeaving(false);
      }}
      className="desk text-white"
    >
      {open && (
        <>
          <div inert={leaving} className="relative flex h-full flex-col">
            <header className="shrink-0 px-3 pt-3 md:px-6 md:pt-5">
              <div className="flex items-center gap-2">
                {past.length > 0 && !held && !asking && (
                  <button type="button" onClick={back} aria-label={t("Back")} title={t("Back")} className="desk-icon">
                    <ArrowLeft className="size-[21px] rtl:rotate-180" aria-hidden />
                  </button>
                )}
                <p className="min-w-0 flex-1 px-2 leading-tight">
                  <span className="block font-display text-[20px] font-medium">Kuldeep</span>
                  <span className="block truncate text-[13.5px] text-white/75">{t("AI assistant at Risho's")}</span>
                </p>
                <a href={`tel:${business.phoneE164}`} aria-label={t("Call us")} title={t("Call us")} className="desk-icon">
                  <Phone className="size-[19px]" aria-hidden />
                </a>
                <button type="button" onClick={close} aria-label={t("Close")} title={t("Close")} className="desk-icon">
                  <X className="size-[22px]" aria-hidden />
                </button>
              </div>
            </header>

            <div ref={log} className="desk-log min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
              <div className={cn("mx-auto flex min-h-full w-full max-w-[720px] flex-col py-7", start && "justify-center")}>
                {lines.map((l, i) => (
                  <p key={i} dir="auto" className={cn(l.who === "you" ? "desk-you" : "desk-line", replied && i === lines.length - 1 && "desk-reply")}>
                    <span className="sr-only">{l.who === "you" ? "You: " : "Kuldeep: "}</span>
                    {replied && l.who === "kuldeep" && i === lines.length - 1 ? <Typing line={l} /> : l.text}
                  </p>
                ))}
                {asking && (
                  <p dir="auto" className="desk-you">
                    <span className="sr-only">You: </span>
                    {asking}
                  </p>
                )}
                <div key={`${id}-${lines.length}-${held}-${!!asking}`} className="desk-turn">
                  {id === "done" && !held && !asking && <GuestCard voice={voice} answers={answers} booked={booked} />}
                  {count && !held && !asking && (
                    <p className="desk-count">
                      <span>{t("Question {n} of {total}", { n: String(count.n), total: String(count.total) })}</span>
                      <span aria-hidden className="desk-bar">
                        <i style={{ width: `${(count.n / count.total) * 100}%` }} />
                      </span>
                    </p>
                  )}
                  <h2 ref={question} tabIndex={-1} className={replied ? "sr-only" : cn("desk-ask", start && "desk-hello")} aria-live="polite">
                    {asking ? (
                      <>
                        <span className="sr-only">{t("Let me check.")}</span>
                        <Dots />
                      </>
                    ) : !held ? step.ask : saving === "saving" ? t("One moment, writing that down.") : t("I couldn't save that just now.")}
                  </h2>
                  {saving === "failed" && held && (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button type="button" className="desk-tap" onClick={() => void save()}>
                        {t("Try again")}
                      </button>
                      <a href={`tel:${business.phoneE164}`} className="desk-tap">
                        {t("Call {phone}")}
                      </a>
                    </div>
                  )}
                  {holding && !held && !asking && <Dots className="mt-3" />}
                  {!held && !asking && step.options && (
                    <div className={cn("mt-4", holding && "invisible", step.look === "photos" ? "desk-photos" : step.look === "days" ? "grid grid-cols-4 gap-2.5" : "flex flex-wrap gap-2.5", start && "justify-center")}>
                      {step.options.map((o) => (
                        <button key={o.label + o.note} type="button" className={cn("desk-tap", o.photo && "desk-tap-photo", step.look === "days" && "desk-tap-day")} onClick={() => say(o.set, o.note ? `${o.label}, ${o.note}` : o.label)}>
                          {o.photo && <Image src={photos[o.photo]} alt="" sizes="220px" className="desk-photo" />}
                          <span>{o.label}</span>
                          {o.note && <span className="text-[13px] font-medium text-white/75">{o.note}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                  {id === "done" && booked && !held && !asking && (
                    <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="btn btn-sun mt-5">
                      {t("Get directions")}
                    </a>
                  )}
                  {problem && (
                    <p role="alert" className="mt-4 text-[16px] font-medium text-sun">
                      {t(problem.text)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[760px] shrink-0 px-3 pb-[max(10px,env(safe-area-inset-bottom))] md:px-5 md:pb-5">
              <Composer
                key={`${id}-${lines.length}-${!!asking}-${!!problem}`}
                voice={voice}
                step={step}
                still={held || !!asking}
                startWith={problem?.question ?? ""}
                onAnswer={say}
                onAsk={ask}
                onList={() => say({ topic: "list" })}
              />
            </div>
          </div>
          {leaving && (
            <div role="alertdialog" aria-labelledby="leave-title" aria-describedby="leave-text" className="desk-leave">
              <div className="desk-turn w-full max-w-[420px] rounded-[20px] bg-cream p-6 text-navy-deep md:p-8">
                <h2 id="leave-title" className="text-[27px] leading-tight font-medium">
                  {t("Go back to the website?")}
                </h2>
                <p id="leave-text" className="mt-2.5 text-[16.5px] leading-relaxed text-muted-ink">
                  {t("You haven't finished yet. Your answers will be here if you open Kuldeep again before leaving the page.")}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" autoFocus onClick={() => setLeaving(false)} className="btn btn-sun min-h-12 flex-1 px-5 whitespace-nowrap">
                    {t("Keep going")}
                  </button>
                  <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost min-h-12 flex-1 px-5 whitespace-nowrap text-navy-deep">
                    {t("Yes, go back")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}

function Dots({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("desk-dots", className)}>
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * The box at the bottom. It takes the answer to the question above (a name, a breed, a number, a
 * date, or a button typed out), and anything else goes to Claude as a question.
 */
function Composer({
  voice,
  step,
  still,
  startWith,
  onAnswer,
  onAsk,
  onList,
}: {
  voice: Voice;
  step: Step;
  /** Saving, or waiting for a reply: nothing to send yet. */
  still: boolean;
  startWith: string;
  onAnswer: (set: Partial<Answers>, said: string) => void;
  onAsk: (question: string) => void;
  onList: () => void;
}) {
  const t = voice.say;
  const field: Field = step.field ?? { key: "question", label: t("Or type your own question"), type: "text" };
  const question = field.key === "question";
  const alone = !step.options;
  const [text, setText] = useState(startWith);
  const [error, setError] = useState<Phrase | null>(null);

  const send = () => {
    if (still) return;
    const option = typedOption(step, text);
    if (option) return onAnswer(option.set, option.note ? `${option.label}, ${option.note}` : option.label);
    // "Do you have a pool?" is never somebody's name.
    if (!question && field.type !== "date" && /[?？؟]\s*$/.test(text)) return onAsk(text.trim().replace(/\s+/g, " ").slice(0, MAX_CHARS));
    const read = readField(field, text);
    if ("error" in read) return setError(read.error);
    if (question) return onAsk(read.value);
    const said = field.type === "date" ? voice.date(read.value) : field.type === "tel" ? read.value.replace(/^(\d{5})/, "$1 ") : read.value;
    onAnswer({ [field.key]: read.value }, said);
  };
  const box = {
    id: "desk-field",
    value: text,
    disabled: still,
    autoFocus: alone,
    "data-alone": alone || undefined,
    "aria-label": field.label,
    "aria-invalid": !!error,
    "aria-describedby": error ? "desk-error" : undefined,
    placeholder: field.label,
    className: "desk-input",
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setText(e.target.value);
      setError(null);
    },
  };
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      {error && (
        <p id="desk-error" role="alert" className="mb-2 px-4 text-[15px] font-medium text-sun">
          {t(error)}
        </p>
      )}
      {field.type === "date" && (
        <label htmlFor="desk-field" className="mb-1.5 block px-4 text-[14px] text-white/80">
          {field.label}
        </label>
      )}
      <div className="desk-composer">
        {question ? (
          <textarea
            {...box}
            rows={1}
            dir="auto"
            maxLength={MAX_CHARS}
            enterKeyHint="send"
            onKeyDown={(e) => {
              // Enter also picks a word on Indian language keyboards, so that one doesn't send.
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              send();
            }}
          />
        ) : (
          <input
            {...box}
            type={field.type}
            min={field.type === "date" ? istToday() : undefined}
            maxLength={field.type === "date" ? undefined : field.type === "tel" ? 60 : MAX_CHARS}
            autoComplete={field.type === "tel" ? "tel" : field.key === "parentName" ? "given-name" : "off"}
            autoCapitalize="words"
            enterKeyHint="next"
          />
        )}
        <button type="submit" disabled={still || !text.trim()} aria-label={t(question ? "Ask" : "Next")} title={t(question ? "Ask" : "Next")} className="desk-send">
          <ArrowUp className="size-[21px]" strokeWidth={2.4} aria-hidden />
        </button>
      </div>
      <p className="mt-2 flex min-h-5 flex-wrap items-center justify-center gap-x-2 text-center text-[12.5px] leading-5 text-white/70">
        {question ? (
          t("Typed questions are answered by AI, which can make mistakes.")
        ) : (
          <button type="button" onClick={onList} disabled={still} className="desk-link">
            {t("Ask a question")}
          </button>
        )}
        <a href="/privacy" target="_blank" className="desk-link">
          {t("Privacy")}
        </a>
      </p>
    </form>
  );
}

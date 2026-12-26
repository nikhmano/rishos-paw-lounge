import { dayNumber, longDate } from "@/content/season";
import { business } from "@/content/site";
import { hourLabel, visitLabel } from "@/lib/slots";

/**
 * Every line Kuldeep's desk can show, in English. A visitor who types in another language gets the
 * same lines in that language: from kuldeep-words/ if it is there, otherwise from Claude (api/words).
 * After changing a line here, change it in kuldeep-words/ too, or it shows in English there.
 */

/** Common questions and their ready-made answers. Every claim rests on a fact in site.ts. */
export const topics = {
  price: ["What does it cost?", "It depends on your pet's size, how long they stay and any special care. Answer a few taps and our team will send you the exact price."],
  cages: ["Do you use cages?", "No. Days are on the lawn, in the play yard and in the pool, and each dog sleeps in its own suite. A closed suite is used only when a dog's behaviour calls for it."],
  anxious: ["My pet gets anxious", "Bring them on the free visit first, so the place is familiar. We keep their food and routine, never push shy dogs into groups, and {behaviourist}, our behaviourist, helps with anxiety."],
  ill: ["What if they fall ill?", "{vet} is on site day and night, so your pet is seen straight away. You get a message from us straight away too."],
  updates: ["Will I get photos?", "Yes. Photos and a note come to your WhatsApp every day, and you can message us any time."],
  fights: ["What about other dogs?", "Groups are matched by size and temperament, and people watch the play. If there is ever a scuffle, you hear it from us straight away."],
  cats: ["Are cats kept apart?", "Yes. Cats have their own indoor lounge, away from the dogs, with shelves to climb and warm corners to sleep in."],
  crackers: ["What about firecrackers?", "Someone is on the premises all night, and {vet} is on site too. Tell us before drop-off if loud noises scare your pet, so we can plan for it."],
  where: ["Where are you?", "{address}, near {area}. You can visit at any hour."],
} as const;

export const phrases = [
  // First, what sits under a reply: these are needed soonest.
  "Plan a stay", "Get my price", "Book a free visit", "Another question", "Carry on", "What next?", "Shall we carry on?",
  "Or type your own question", "Ask", "Typed questions are answered by AI, which can make mistakes.", "Privacy", "Back", "Call us", "Close",
  "AI assistant at Risho's", "Your pet", "Dog", "Cat",

  "Hi, I'm Kuldeep. What do you need?", "A stay while I'm away", "Day care", "A free visit", "I have a question", "What would you like to know?",
  "Happy to. A few quick questions, then your visit is booked.",
  "Happy to help. Most of these are one tap, then our team sends you the exact price.", "Question {n} of {total}",
  "Dog or cat?", "What's your dog's name?", "What's your cat's name?", "Name", "What breed is {pet}?", "Breed, or mixed",
  "Indie", "Labrador", "Golden", "Golden Retriever", "Shih Tzu", "Beagle", "German Shepherd", "Husky", "Pomeranian", "Rottweiler",
  "Roughly how heavy is {pet}?", "Under 10 kg", "10–25 kg", "25–40 kg", "Over 40 kg",

  "What should we know about {pet}?", "Easy-going", "Gets anxious", "Takes medicines", "Not good with other dogs", "Never stayed away before",
  "Are {pet}'s vaccines up to date?", "Yes", "One is due", "Not sure",
  "When does {pet} arrive?", "Which day do you need?", "Today", "Tomorrow", "Or a later date", "How many nights?", "A week", "Two weeks", "Not sure yet",
  "And your name?", "Your name", "What's your mobile number?", "Which mobile number should we send the price to?", "10-digit mobile",

  "Would you like to see the place first? It's free.", "Yes, pick a time", "Not now", "Which day suits you?", "What time of day?",
  "Morning", "Afternoon", "Evening", "Before 6 AM", "What time?",
  "Your visit is booked for {when}. Bring {pet} along, and the vaccination card.",
  "Thank you, {parent}. Our team will send the price and confirm {pet}'s dates.",
  "Change the time", "Plan {pet}'s stay", "Ask a question", "Next", "{from} to {to}", "From {from}", "Stay", "Visit", "Visit booked", "Pet parent", "Get directions",

  "We'll go at {pet}'s pace. Shy dogs are never pushed into groups, and our behaviourist helps with anxiety.",
  "{pet} will be in a quiet indoor lounge for cats only, away from the dogs.",
  "Medicines are given on time, and {vet} is on site 24/7.",
  "Good to know. {behaviourist}, our behaviourist, works with this. The team will talk it through with you first.",
  "Then a free visit first will help {pet} get to know the place.",
  "Our vet can give it here. Core vaccines must be up to date for every guest.",
  "Check the vaccination card when you can. If one is due, our vet can give it here.",

  "Let me check.", "One moment, writing that down.", "I couldn't save that just now.", "Try again", "Call {phone}",
  "That time has just gone. Let's find another.", "That's a lot of questions at once. Give it a minute, or call us.",
  "I couldn't answer that just now. Try again, or call us.", "That should be a 10-digit Indian mobile number.", "Pick today or a later day.",
  "Type your question first.", "Type it here first.",
  "Go back to the website?", "You haven't finished yet. Your answers will be here if you open Kuldeep again before leaving the page.", "Keep going", "Yes, go back",

  ...Object.values(topics).flat(),
] as const;

export type Phrase = (typeof phrases)[number];
export type Words = Partial<Record<string, string>>;

/** Keeps a phone number on one line and in order, even inside Arabic or Urdu. */
export const holdNumbers = (text: string) => text.replace(/\+?\d[\d ]{8,}\d/g, (n) => `\u2066${n.replaceAll(" ", "\u00a0")}\u2069`);

const facts: Record<string, string> = {
  vet: business.vet,
  behaviourist: business.behaviourist,
  address: `${business.address.street}, ${business.address.locality}`,
  area: business.address.area,
  phone: holdNumbers(business.phoneDisplay),
};

/** How Kuldeep speaks: his lines, and dates, in one language. */
export type Voice = {
  lang: string;
  say: (phrase: Phrase, fill?: Record<string, string>) => string;
  /** The same for text that may not be one of his lines, such as a breed someone typed. */
  word: (text: string) => string;
  /** "Wed 30 Dec" */
  date: (iso: string) => string;
  /** The parts of a day button. */
  weekday: (iso: string) => string;
  dayMonth: (iso: string) => string;
  /** "Sun, 27 Dec, 6:00 PM" */
  visit: (iso: string, hour: number) => string;
};

export function voiceIn(lang: string, words: Words): Voice {
  const word = (text: string) => words[text] ?? text;
  // Indian English dates ("2 Jan"), also for languages typed in English letters. Digits stay 0-9 everywhere.
  const locale = lang === "en" || lang.endsWith("-Latn") ? "en-IN" : `${lang}-u-nu-latn-ca-gregory`;
  const on = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o }).format(new Date(`${iso}T00:00:00Z`));
  const english = locale.startsWith("en");
  const full = { weekday: "short", day: "numeric", month: "short" } as const;
  return {
    lang,
    word,
    say: (phrase, fill) => word(phrase).replace(/\{(\w+)\}/g, (all, k: string) => fill?.[k] ?? facts[k] ?? all),
    date: (iso) => (english ? longDate(dayNumber(iso)) : on(iso, full)),
    weekday: (iso) => on(iso, { weekday: "short" }),
    dayMonth: (iso) => on(iso, { day: "numeric", month: "short" }),
    visit: (iso, hour) => (english ? visitLabel(iso, hour) : `${on(iso, full)}, ${hourLabel(hour)}`),
  };
}

export const english = voiceIn("en", {});

/** A language code Kuldeep can be asked for: "kn", or "hi-Latn" for Hindi typed in English letters. */
export function isLanguage(code: string) {
  if (!/^[a-z]{2,3}(-Latn)?$/.test(code)) return false;
  const base = code.slice(0, code.includes("-") ? code.indexOf("-") : undefined);
  return new Intl.DisplayNames("en", { type: "language", fallback: "none" }).of(base) !== undefined;
}

/**
 * The language to answer in, from the code Claude gave. "-Latn" only means something for languages
 * with letters of their own, so "en-Latn" is plain English and "es-Latn" plain Spanish.
 */
export function languageFrom(code: string) {
  const short = code.trim().replace(/-(?!Latn$)\w+$/, ""); // en-IN is en
  if (!isLanguage(short)) return "en";
  const base = short.replace("-Latn", "");
  return new Intl.Locale(base).maximize().script === "Latn" ? base : short;
}

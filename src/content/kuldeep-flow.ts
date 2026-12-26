import { english, topics, type Phrase, type Voice } from "@/content/kuldeep-phrases";
import { dayNumber, isoDay } from "@/content/season";
import { hourLabel, isBookable, istToday, nextDays, slotGroups } from "@/lib/slots";

/**
 * Kuldeep's side of the conversation. The questions, buttons and common answers are fixed, so they
 * are instant; only a question someone types goes to Claude (kuldeep.ts, api/chat).
 * nextStep() decides what to ask, stepFor() says how, and react() is his word on the last answer.
 * The words themselves are in kuldeep-phrases.ts; a Voice says them in the visitor's language.
 * What gets saved for the team is always in English.
 */

export type Answers = {
  intent?: "visit" | "stay" | "daycare";
  /** "list" while choosing a question, then the question itself. */
  topic?: "list" | "typed" | TopicId;
  /** The last question they typed, for the team's note. */
  asked?: string;
  petType?: "dog" | "cat";
  petName?: string;
  breed?: string;
  petWeight?: string;
  care?: "easy" | "anxious" | "medicine" | "dogs" | "new";
  vaccines?: "yes" | "due" | "unsure";
  arrival?: string;
  /** 0 means not decided. */
  nights?: number;
  parentName?: string;
  phone?: string;
  /** After a stay: whether they'd like to see the place first. */
  seeFirst?: boolean;
  visitDate?: string;
  visitPart?: (typeof slotGroups)[number]["id"];
  visitHour?: number;
};

/** Longest question we accept, and how much of the conversation goes along with it. */
export const MAX_CHARS = 300;
export const MAX_LINES = 12;

export type StepId =
  | "intent" | "topic" | "topicDone" | "petType" | "petName" | "breed" | "petWeight" | "care"
  | "vaccines" | "arrival" | "nights" | "parentName" | "phone" | "seeFirst" | "visitDate"
  | "visitPart" | "visitHour" | "done";

export type TopicId = keyof typeof topics;

/* ---------- What comes next ---------- */

export function nextStep(a: Answers): StepId {
  if (a.topic === "list") return "topic";
  if (a.topic) return "topicDone";
  if (!a.intent) return "intent";

  if (!a.petType) return "petType";
  if (!a.petName) return "petName";

  if (a.intent !== "visit") {
    if (a.petType === "dog") {
      if (!a.breed) return "breed";
      if (!a.petWeight) return "petWeight";
    }
    if (!a.care) return "care";
    if (!a.vaccines) return "vaccines";
    if (!a.arrival) return "arrival";
    if (a.intent === "stay" && a.nights === undefined) return "nights";
  } else {
    const visit = nextVisitStep(a);
    if (visit) return visit;
  }

  if (!a.parentName) return "parentName";
  if (!a.phone) return "phone";

  if (a.intent !== "visit" && a.visitHour === undefined) {
    if (a.seeFirst === undefined) return "seeFirst";
    if (a.seeFirst) return nextVisitStep(a) ?? "done";
  }
  return "done";
}

function nextVisitStep(a: Answers): StepId | null {
  if (!a.visitDate) return "visitDate";
  if (!a.visitPart) return "visitPart";
  if (a.visitHour === undefined) return "visitHour";
  return null;
}

/** Stand-ins for questions not reached yet, only to count how many are left. */
const unasked: Partial<Record<StepId, Partial<Answers>>> = {
  petType: { petType: "dog" }, petName: { petName: "-" }, breed: { breed: "-" }, petWeight: { petWeight: "-" },
  care: { care: "easy" }, vaccines: { vaccines: "yes" }, arrival: { arrival: "-" }, nights: { nights: 0 }, visitDate: { visitDate: "-" },
  visitPart: { visitPart: "morning" }, visitHour: { visitHour: 0 }, parentName: { parentName: "-" }, phone: { phone: "-" },
};

/** Which question this is and how many there are, up to the phone number. Null when it isn't one of them. */
export function progress(a: Answers): { n: number; total: number } | null {
  const now = nextStep(a);
  if (!a.intent || a.topic || a.phone || !unasked[now]) return null;
  const count = (from: Answers) => {
    let at = from;
    let steps = 0;
    for (let id = nextStep(at); unasked[id]; id = nextStep(at)) {
      at = { ...at, ...unasked[id] };
      steps++;
    }
    return steps;
  };
  // A cat has fewer questions than a dog.
  const total = count({ intent: a.intent, ...(a.petType === "cat" && { petType: "cat" as const }) }) + (a.petType === "cat" ? 1 : 0);
  return { n: total - count(a) + 1, total };
}

/* ---------- How it is asked ---------- */

export type Option = {
  label: string;
  /** A second, smaller line. */
  note?: string;
  /** Key of a photo in the chat's own picture list. */
  photo?: string;
  set: Partial<Answers>;
};
export type Field = { key: "question" | "petName" | "breed" | "parentName" | "phone" | "arrival"; label: string; type: "text" | "tel" | "date" };
export type Step = { ask: string; look?: "photos" | "days"; options?: Option[]; field?: Field };

const dayOptions = (v: Voice, count: number, set: (iso: string) => Partial<Answers>): Option[] =>
  nextDays(count).map((d, i) => ({ label: i === 0 ? v.say("Today") : i === 1 ? v.say("Tomorrow") : v.weekday(d.iso), note: v.dayMonth(d.iso), set: set(d.iso) }));

const openHours = (a: Answers, hours: readonly number[]) => hours.filter((h) => isBookable(a.visitDate!, h));

const partNames = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", night: "Before 6 AM" } as const;

export function stepFor(id: StepId, a: Answers, v: Voice = english): Step {
  const pet = a.petName ?? v.say("Your pet");
  const say = (phrase: Phrase) => v.say(phrase, { pet });
  const typed: Field = { key: "question", label: say("Or type your own question"), type: "text" };
  switch (id) {
    case "intent":
      return {
        ask: say("Hi, I'm Kuldeep. What do you need?"),
        options: [
          { label: say("A stay while I'm away"), set: { intent: "stay" } },
          { label: say("Day care"), set: { intent: "daycare" } },
          { label: say("A free visit"), set: { intent: "visit" } },
          { label: say("I have a question"), set: { topic: "list" } },
        ],
        field: typed,
      };
    case "topic":
      return {
        ask: say("What would you like to know?"),
        options: (Object.keys(topics) as TopicId[]).map((t) => ({ label: say(topics[t][0]), set: { topic: t } })),
        field: typed,
      };
    case "topicDone":
      return {
        ask: say(a.intent ? "Shall we carry on?" : "What next?"),
        options: [
          ...(a.intent
            ? [{ label: say("Carry on"), set: { topic: undefined } }]
            : [
                { label: say(a.topic === "price" ? "Get my price" : "Plan a stay"), set: { topic: undefined, intent: "stay" as const } },
                { label: say("Book a free visit"), set: { topic: undefined, intent: "visit" as const } },
              ]),
          { label: say("Another question"), set: { topic: "list" } },
        ],
        field: typed,
      };
    case "petType":
      return {
        ask: say("Dog or cat?"),
        look: "photos",
        options: [
          { label: say("Dog"), photo: "goldenRetriever", set: { petType: "dog" } },
          { label: say("Cat"), photo: "indieCat", set: { petType: "cat" } },
        ],
      };
    case "petName":
      return { ask: say(a.petType === "cat" ? "What's your cat's name?" : "What's your dog's name?"), field: { key: "petName", label: say("Name"), type: "text" } };
    case "breed":
      return {
        ask: say("What breed is {pet}?"),
        look: "photos",
        options: [
          { label: say("Indie"), photo: "indianPariah", set: { breed: "Indie" } },
          { label: say("Labrador"), photo: "labradorRetriever", set: { breed: "Labrador" } },
          { label: say("Golden"), photo: "goldenRetriever", set: { breed: "Golden Retriever" } },
          { label: say("Shih Tzu"), photo: "shihTzu", set: { breed: "Shih Tzu" } },
          { label: say("Beagle"), photo: "beagle", set: { breed: "Beagle" } },
          { label: say("German Shepherd"), photo: "germanShepherd", set: { breed: "German Shepherd" } },
          { label: say("Husky"), photo: "siberianHusky", set: { breed: "Husky" } },
          { label: say("Pomeranian"), photo: "pomeranian", set: { breed: "Pomeranian" } },
          { label: say("Rottweiler"), photo: "rottweiler", set: { breed: "Rottweiler" } },
        ],
        field: { key: "breed", label: say("Breed, or mixed"), type: "text" },
      };
    case "petWeight":
      return {
        ask: say("Roughly how heavy is {pet}?"),
        options: (["Under 10 kg", "10–25 kg", "25–40 kg", "Over 40 kg"] as const).map((w) => ({ label: say(w), set: { petWeight: w } })),
      };
    case "care":
      return {
        ask: say("What should we know about {pet}?"),
        options: [
          { label: say("Easy-going"), set: { care: "easy" } },
          { label: say("Gets anxious"), set: { care: "anxious" } },
          { label: say("Takes medicines"), set: { care: "medicine" } },
          a.petType === "dog"
            ? { label: say("Not good with other dogs"), set: { care: "dogs" } }
            : { label: say("Never stayed away before"), set: { care: "new" } },
        ],
      };
    case "vaccines":
      return {
        ask: say("Are {pet}'s vaccines up to date?"),
        options: [
          { label: say("Yes"), set: { vaccines: "yes" } },
          { label: say("One is due"), set: { vaccines: "due" } },
          { label: say("Not sure"), set: { vaccines: "unsure" } },
        ],
      };
    case "arrival":
      return {
        ask: say(a.intent === "stay" ? "When does {pet} arrive?" : "Which day do you need?"),
        look: "days",
        options: dayOptions(v, 8, (arrival) => ({ arrival })),
        field: { key: "arrival", label: say("Or a later date"), type: "date" },
      };
    case "nights":
      return {
        ask: say("How many nights?"),
        options: [
          ...[1, 2, 3, 4, 5].map((n) => ({ label: String(n), set: { nights: n } })),
          { label: say("A week"), set: { nights: 7 } },
          { label: say("Two weeks"), set: { nights: 14 } },
          { label: say("Not sure yet"), set: { nights: 0 } },
        ],
      };
    case "parentName":
      return { ask: say("And your name?"), field: { key: "parentName", label: say("Your name"), type: "text" } };
    case "phone":
      return {
        ask: say(a.intent === "visit" ? "What's your mobile number?" : "Which mobile number should we send the price to?"),
        field: { key: "phone", label: say("10-digit mobile"), type: "tel" },
      };
    case "seeFirst":
      return {
        ask: say("Would you like to see the place first? It's free."),
        options: [
          { label: say("Yes, pick a time"), set: { seeFirst: true } },
          { label: say("Not now"), set: { seeFirst: false } },
        ],
      };
    case "visitDate":
      return {
        ask: say("Which day suits you?"),
        look: "days",
        // Late at night the last hours of today are already gone.
        options: dayOptions(v, 9, (visitDate) => ({ visitDate })).filter((o) => isBookable(o.set.visitDate!, 23)).slice(0, 8),
      };
    case "visitPart":
      return {
        ask: say("What time of day?"),
        options: slotGroups
          .filter((g) => openHours(a, g.hours).length)
          .map((g) => ({ label: say(partNames[g.id]), set: { visitPart: g.id } })),
      };
    case "visitHour":
      return {
        ask: say("What time?"),
        options: openHours(a, slotGroups.find((g) => g.id === a.visitPart)!.hours).map((h) => ({
          label: hourLabel(h).replace(":00", ""),
          set: { visitHour: h },
        })),
      };
    case "done":
      return {
        // Both, when they asked for both, so nobody wonders whether the stay was noted.
        ask: [
          a.intent !== "visit" && v.say("Thank you, {parent}. Our team will send the price and confirm {pet}'s dates.", { pet, parent: a.parentName ?? "" }),
          a.visitDate &&
            a.visitHour !== undefined &&
            v.say("Your visit is booked for {when}. Bring {pet} along, and the vaccination card.", { pet, when: v.visit(a.visitDate, a.visitHour) }),
        ]
          .filter(Boolean)
          .join(" "),
        options: [
          ...(a.visitHour !== undefined
            ? [{ label: say("Change the time"), set: { visitDate: undefined, visitPart: undefined, visitHour: undefined, seeFirst: true } }]
            : [{ label: say("Book a free visit"), set: { seeFirst: true } }]),
          ...(a.intent === "visit" ? [{ label: say("Plan {pet}'s stay"), set: { intent: "stay" as const } }] : []),
          { label: say("Ask a question"), set: { topic: "list" } },
        ],
      };
  }
}

/** His word on what they just said, when it deserves one. */
export function react(set: Partial<Answers>, a: Answers, v: Voice = english): string | null {
  const say = (phrase: Phrase) => v.say(phrase, { pet: a.petName ?? v.say("Your pet") });
  if (set.topic && set.topic !== "list" && set.topic !== "typed") return say(topics[set.topic][1]);
  // The first word: what the questions are for.
  if (set.intent) return say(set.intent === "visit" ? "Happy to. A few quick questions, then your visit is booked." : "Happy to help. Most of these are one tap, then our team sends you the exact price.");
  if (set.care === "anxious")
    return a.petType === "dog"
      ? say("We'll go at {pet}'s pace. Shy dogs are never pushed into groups, and our behaviourist helps with anxiety.")
      : say("{pet} will be in a quiet indoor lounge for cats only, away from the dogs.");
  if (set.care === "medicine") return say("Medicines are given on time, and {vet} is on site 24/7.");
  if (set.care === "dogs") return say("Good to know. {behaviourist}, our behaviourist, works with this. The team will talk it through with you first.");
  if (set.care === "new") return say("Then a free visit first will help {pet} get to know the place.");
  if (set.vaccines === "due") return say("Our vet can give it here. Core vaccines must be up to date for every guest.");
  if (set.vaccines === "unsure") return say("Check the vaccination card when you can. If one is due, our vet can give it here.");
  return null;
}

/* ---------- What gets written down ---------- */

export function stayText(a: Answers, v: Voice = english) {
  if (!a.arrival || a.intent === "visit") return null;
  const from = v.date(a.arrival);
  if (a.intent === "daycare") return from;
  return a.nights ? v.say("{from} to {to}", { from, to: v.date(isoDay(dayNumber(a.arrival) + a.nights)) }) : v.say("From {from}", { from });
}

const careNotes = { easy: null, anxious: "Gets anxious", medicine: "Takes medicines", dogs: "Not good with other dogs", new: "Never stayed away before" };

/** What the server saves: the same shape however the conversation went. */
export function toDetails(a: Answers) {
  const stay = stayText(a);
  return {
    petName: a.petName ?? null,
    petType: a.petType ?? null,
    petWeight: a.petWeight ?? null,
    stayDates: stay && `${a.intent === "daycare" ? "Day care" : "Boarding"}: ${stay}`,
    parentName: a.parentName ?? null,
    phone: a.phone ?? null,
    visitDate: a.visitHour === undefined ? null : (a.visitDate ?? null),
    visitHour: a.visitHour ?? null,
    breed: a.breed || null,
    service: !stay ? null : a.intent === "daycare" ? ("daycare" as const) : ("boarding" as const),
    stayFrom: stay ? (a.arrival ?? null) : null,
    stayTo: !stay ? null : a.intent === "daycare" ? (a.arrival ?? null) : a.nights ? isoDay(dayNumber(a.arrival!) + a.nights) : null,
    notes:
      [
        a.care && careNotes[a.care],
        a.vaccines === "due" ? "Vaccine due" : a.vaccines === "unsure" ? "Vaccines not confirmed" : null,
        a.asked && `Asked: ${a.asked.slice(0, 160)}`,
      ]
        .filter(Boolean)
        .join("\n") || null,
  };
}

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

/** The button they typed out instead of tapping, if it is one. */
export const typedOption = (step: Step, text: string) => step.options?.find((o) => plain(o.label) === plain(text));

/** Checks a typed answer: what to store, or what's wrong with it. */
export function readField(field: Field, raw: string): { value: string } | { error: Phrase } {
  const value = raw.trim().replace(/\s+/g, " ");
  if (field.type === "tel") {
    const digits = value.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
    return /^[6-9]\d{9}$/.test(digits) ? { value: digits } : { error: "That should be a 10-digit Indian mobile number." };
  }
  if (field.type === "date") return value >= istToday() ? { value } : { error: "Pick today or a later day." };
  if (field.key === "question") return value ? { value: value.slice(0, MAX_CHARS) } : { error: "Type your question first." };
  return value ? { value: value.slice(0, 60) } : { error: "Type it here first." };
}

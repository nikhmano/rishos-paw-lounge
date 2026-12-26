import type { Answers } from "@/content/kuldeep-flow";

/** Any part of the page can open Kuldeep, with some answers already given and the words to show for them. */
export type Opening = { set: Partial<Answers>; said?: string };
export const OPEN_CHAT = "kuldeep:open";

export function openChat(opening: Opening = { set: {} }) {
  window.dispatchEvent(new CustomEvent<Opening>(OPEN_CHAT, { detail: opening }));
}

/** What a link to #book can ask for in its data-ask. With none, it books a free visit. */
export const openings: Record<string, Opening> = {
  menu: { set: {} },
  visit: { set: { intent: "visit" }, said: "A free visit" },
  stay: { set: { intent: "stay" }, said: "A stay while I'm away" },
  daycare: { set: { intent: "daycare" }, said: "Day care" },
  question: { set: { topic: "list" }, said: "I have a question" },
  crackers: { set: { topic: "crackers" }, said: "What about firecrackers?" },
};

export const ASK_KULDEEP = "kuldeep:ask";

/** Opens the chat with something they typed on the page. */
export const askKuldeep = (question: string) => window.dispatchEvent(new CustomEvent<string>(ASK_KULDEEP, { detail: question }));

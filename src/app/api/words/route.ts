import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { isLanguage, languageFrom, phrases, type Words } from "@/content/kuldeep-phrases";
import { stored } from "@/content/kuldeep-words";
import { allow } from "@/lib/server/rate-limit";

const DAY = 24 * 60 * 60_000;
const PER_CALL = 24;

const fail = (error: "bad_request" | "busy" | "unavailable", status: number) => Response.json({ error }, { status });
const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

/** Translations made since this server started, so each language is paid for once. */
const made = new Map<string, Promise<Words>>();

async function translate(client: Anthropic, lang: string, part: readonly string[]): Promise<Words> {
  const name = new Intl.DisplayNames("en", { type: "language" }).of(lang.replace("-Latn", ""));
  const latin = lang.endsWith("-Latn");
  const into = latin ? `${name}, written in English letters the way people text it` : name;
  // Where we keep the language in its own script, only the letters need changing.
  const script = latin ? stored[lang.replace("-Latn", "")] : undefined;
  const res = await client.messages.parse({
    model: "claude-haiku-5-5",
    max_tokens: 8000,
    output_config: { effort: "low", format: zodOutputFormat(z.object(Object.fromEntries(part.map((_, i) => [`p${i}`, z.string()])))) },
    system: script
      ? `Respell these ${name} lines in English letters, the way ${name} speakers casually text. Keep every word: do not translate, and never swap in Hindi or another language. English loan words get their English spelling. Use plain a-z letters with no accents. Keep every {placeholder}, WhatsApp, AI, AM, PM, Risho's and digits exactly as they are.`
      : `You translate the buttons and short lines of a pet boarding website's chat desk from English into ${into}. Write what a friendly front desk person would naturally say: everyday spoken words, polite form of "you", and common English loan words where people really use them. Keep the exact meaning and add nothing. Where the grammar allows, word it so it doesn't show whether the speaker or the pet is male or female. Buttons stay as short as the English. Keep every {placeholder} exactly as it is; {pet} is an animal's name and {parent} a person's. "Suite" is a pet's room, "guest" is a pet that stays, "indie" is the Indian street breed, "vet" is an animal doctor. Write breed names by sound. Keep WhatsApp, AI, AM, PM, Risho's and digits as they are.`,
    messages: [{ role: "user", content: JSON.stringify(Object.fromEntries(part.map((p, i) => [`p${i}`, script?.[p] ?? p]))) }],
  });
  if (res.stop_reason !== "end_turn" || !res.parsed_output) throw new Error(`no translation (${res.stop_reason})`);
  const out = res.parsed_output as Record<string, string>;
  // A line that lost a name or a date is worse than an English one.
  return Object.fromEntries(part.map((p, i) => [p, out[`p${i}`].trim()]).filter(([p, w]) => w && blanks(p) === blanks(w)));
}

function wordsIn(lang: string) {
  const known = made.get(lang);
  if (known) return known;
  const client = new Anthropic({ timeout: 25_000, maxRetries: 3 });
  const parts = Array.from({ length: Math.ceil(phrases.length / PER_CALL) }, (_, i) => phrases.slice(i * PER_CALL, (i + 1) * PER_CALL));
  const words = Promise.all(parts.map((p) => translate(client, lang, p))).then((all): Words => Object.assign({}, ...all));
  made.set(lang, words);
  words.catch(() => made.delete(lang));
  return words;
}

/** Kuldeep's fixed lines in another language: ours if we keep one, otherwise Claude's. */
export async function GET(request: Request) {
  if ((request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") return fail("bad_request", 403);
  const lang = new URL(request.url).searchParams.get("lang") ?? "";
  if (!isLanguage(lang) || lang === "en" || languageFrom(lang) !== lang) return fail("bad_request", 400);

  const ours = stored[lang];
  if (!ours && !made.has(lang)) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!allow(`w:${ip}`, 10, DAY) || !allow("words", 200, DAY)) return fail("busy", 429);
  }
  try {
    // Kept by the browser for an hour, and by Vercel's network until the next deployment.
    return Response.json(ours ?? (await wordsIn(lang)), { headers: { "Cache-Control": "public, max-age=3600, s-maxage=2592000" } });
  } catch (e) {
    console.error("Kuldeep: no words in", lang, e instanceof Error ? e.message : e);
    return fail("unavailable", 503);
  }
}

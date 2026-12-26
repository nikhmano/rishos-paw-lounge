import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { systemPrompt } from "@/content/kuldeep";
import { MAX_CHARS, MAX_LINES } from "@/content/kuldeep-flow";
import { languageFrom } from "@/content/kuldeep-phrases";
import { allow } from "@/lib/server/rate-limit";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1000) }))
    .min(1)
    .max(MAX_LINES)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user" && m[m.length - 1].content.length <= MAX_CHARS),
});

const answerSchema = z.object({
  /** The language they typed in, so the buttons can follow. */
  language: z.string(),
  /** Set when they said what they need, so the questions can start. */
  wants: z.enum(["stay", "daycare", "visit"]).nullable(),
  petType: z.enum(["dog", "cat"]).nullable(),
  petName: z.string().nullable(),
  breed: z.string().nullable(),
  reply: z.string(),
});
export type ChatAnswer = z.infer<typeof answerSchema>;

const fail = (error: "bad_request" | "busy" | "unavailable", status: number) => Response.json({ error }, { status });

/** Claude's answer to a question someone typed to Kuldeep. The key stays on the server; nothing is stored. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return fail("bad_request", 403);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("bad_request", 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(`m:${ip}`, 8, MINUTE) || !allow(`d:${ip}`, 80, DAY) || !allow("all", 3000, DAY)) return fail("busy", 429);

  try {
    const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
    const res = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 2048, // room for a little thinking; the prompt keeps the reply itself short
      output_config: { effort: "low", format: zodOutputFormat(answerSchema) },
      system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
      messages: parsed.data.messages,
    });
    const answer = res.parsed_output;
    if (res.stop_reason !== "end_turn" || !answer?.reply.trim()) {
      console.error("Kuldeep gave no usable answer", res.stop_reason);
      return fail("unavailable", 502);
    }
    const short = (v: string | null) => v?.trim().slice(0, 60) || null;
    return Response.json({
      language: languageFrom(answer.language),
      wants: answer.wants,
      petType: answer.petType,
      petName: short(answer.petName),
      breed: short(answer.breed),
      reply: answer.reply.trim(),
    } satisfies ChatAnswer);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.error("Kuldeep: the Claude API key is wrong or missing");
    else if (e instanceof Anthropic.RateLimitError) console.error("Kuldeep: Claude API rate or spend limit reached");
    else if (e instanceof Anthropic.APIError) console.error("Kuldeep: Claude API error", e.status, e.message);
    else console.error("Kuldeep failed", e instanceof Error ? e.message : e);
    return fail("unavailable", 503);
  }
}

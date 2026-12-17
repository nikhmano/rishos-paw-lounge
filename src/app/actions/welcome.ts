"use server";

import { ConvexError } from "convex/values";
import { z } from "zod";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { convexServer, leadsSecret } from "@/lib/server/convex";

/** The parent's details form: the pet's photo (required) and how to look after them. */

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || undefined);
const day = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Check the date")
  .transform((s) => s || undefined);

const schema = z.object({
  token: z.string().regex(/^[a-f0-9]{16,64}$/),
  breed: text(80),
  sex: z.enum(["male", "female", ""]).transform((s) => s || undefined),
  birthDate: day,
  weight: text(20),
  vaccinatedUntil: day,
  diet: text(1000),
  medical: text(1000),
  behaviour: text(1000),
  notes: text(1000),
});

const PHOTO_MAX = 8 * 1024 * 1024;

export async function submitWelcome(
  form: FormData,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = schema.safeParse(
    Object.fromEntries(
      [...form.entries()].filter(([, v]) => typeof v === "string"),
    ),
  );
  if (!parsed.success)
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  const { token, ...fields } = parsed.data;
  const photo = form.get("photo");
  const secret = leadsSecret();
  try {
    let photoId: Id<"_storage"> | undefined;
    if (photo instanceof File && photo.size > 0) {
      if (!photo.type.startsWith("image/"))
        return { ok: false, error: "The photo must be an image." };
      if (photo.size > PHOTO_MAX)
        return {
          ok: false,
          error: "That photo is too large. Please pick a smaller one.",
        };
      const url = await convexServer().mutation(api.welcome.uploadUrl, {
        secret,
      });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": photo.type },
        body: photo,
      });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      photoId = ((await res.json()) as { storageId: Id<"_storage"> }).storageId;
    }
    await convexServer().mutation(api.welcome.submit, {
      secret,
      token,
      photoId,
      ...fields,
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof ConvexError) return { ok: false, error: String(e.data) };
    console.error(e);
    return { ok: false, error: "That didn't send. Please try again." };
  }
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { memberById } from "@/components/crm/team";
import { passwordOk, SESSION_COOKIE, SESSION_DAYS, sessionFor, loginConfigured } from "@/lib/server/staff";

export type SignInState = { error?: string; member?: string };

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const member = String(form.get("member") ?? "");
  const password = String(form.get("password") ?? "");
  if (!loginConfigured()) return { error: "Sign-in isn't set up on this server yet.", member };
  if (!memberById(member)) return { error: "Pick your name first.", member };
  if (!passwordOk(password)) {
    await new Promise((r) => setTimeout(r, 700)); // slows down guessing
    return { error: "That password isn't right.", member };
  }
  (await cookies()).set(SESSION_COOKIE, sessionFor(member), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  redirect("/crm");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/crm/sign-in");
}

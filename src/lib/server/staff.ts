import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { memberById } from "@/components/crm/team";

/**
 * Team sign-in: pick your name, type the shared password (CRM_PASSWORD).
 * The session is a signed cookie: "<member>.<expires>.<signature>".
 */
export const SESSION_COOKIE = "rpl_staff";
export const SESSION_DAYS = 30;

const secret = () => process.env.CRM_SESSION_SECRET || process.env.LEADS_SERVER_SECRET || "";
export const loginConfigured = () => Boolean(process.env.CRM_PASSWORD && secret());

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

const same = (a: string, b: string) => {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
};

export const passwordOk = (typed: string) => loginConfigured() && same(typed, process.env.CRM_PASSWORD!);

export function sessionFor(memberId: string) {
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  const payload = `${memberId}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

/** The signed-in team member, or null. */
export async function requireStaff() {
  if (!loginConfigured()) return null;
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const [id, exp, sig] = raw.split(".");
  if (!id || !exp || !sig || !same(sig, sign(`${id}.${exp}`))) return null;
  if (Number(exp) < Date.now()) return null;
  const member = memberById(id);
  if (!member) return null;
  return { id: member.id, name: member.name, role: member.role, full: Boolean(member.full) };
}

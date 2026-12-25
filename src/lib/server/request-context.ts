import "server-only";
import { cookies, headers } from "next/headers";

/** What Meta needs to match a lead to an ad click. */
export async function requestContext() {
  const h = await headers();
  const c = await cookies();
  const ip =
    h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  return { ip, userAgent: h.get("user-agent"), fbp: c.get("_fbp")?.value, fbc: c.get("_fbc")?.value };
}

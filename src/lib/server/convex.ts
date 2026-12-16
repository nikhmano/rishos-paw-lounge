import "server-only";
import { ConvexHttpClient } from "convex/browser";

export function convexServer() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
  return new ConvexHttpClient(url);
}

export function leadsSecret() {
  const secret = process.env.LEADS_SERVER_SECRET;
  if (!secret) throw new Error("LEADS_SERVER_SECRET is not set");
  return secret;
}

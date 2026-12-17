import { ConvexError } from "convex/values";

/**
 * Every Convex function is called only from the Next.js server, never from the
 * browser. The shared secret keeps the public Convex URL from being used to
 * read or write data directly.
 */
export function assertServer(secret: string) {
  const expected = process.env.LEADS_SERVER_SECRET;
  if (!expected || secret !== expected) {
    throw new ConvexError("Not allowed");
  }
}

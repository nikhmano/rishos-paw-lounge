import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { clerkConfigured, crmDevBypass } from "./clerk-config";

/** Signed in AND on the CRM_ALLOWED_EMAILS list (comma-separated). An empty list allows any signed-in user, for local development only. */
export async function requireStaff() {
  if (crmDevBypass) return { userId: "local-preview", email: "local@preview", name: "Admin", role: "Admin" };
  if (!clerkConfigured) return null;
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  const allowed = (process.env.CRM_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const emails = user?.emailAddresses.map((e) => e.emailAddress.toLowerCase()) ?? [];
  if (allowed.length && !emails.some((e) => allowed.includes(e))) return null;
  if (!allowed.length && process.env.NODE_ENV === "production") return null;
  const name = user?.firstName || user?.fullName || emails[0]?.split("@")[0] || "there";
  // Everyone on the allowlist is an admin for now; roles come later.
  return { userId, email: emails[0], name, role: "Admin" };
}

import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Clerk only runs on the CRM. Each CRM page and server action checks the
 * signed-in user itself (requireStaff), as Clerk recommends, so nothing here
 * decides access by path. Without Clerk keys the CRM shows a setup notice.
 */
const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

export default hasClerk ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  matcher: ["/crm/:path*", "/__clerk/:path*"],
};

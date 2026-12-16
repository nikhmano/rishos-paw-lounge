export const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

/** Local preview of the CRM without Clerk. Only ever honoured by `next dev`. */
export const crmDevBypass =
  !clerkConfigured && process.env.NODE_ENV === "development" && process.env.CRM_DEV_BYPASS === "1";

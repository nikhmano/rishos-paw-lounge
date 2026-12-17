import "server-only";

/**
 * Until the CRM goes live, every website lead is also written to a Google Sheet (a Google Apps
 * Script web app adds or updates the row by lead id). Off when GOOGLE_SHEET_WEBHOOK isn't set.
 */
export type SheetRow = {
  leadId: string;
  stage: "Details left" | "Visit booked";
  parentName?: string;
  phone?: string;
  email?: string;
  petName?: string;
  petType?: string;
  petWeight?: string;
  visit?: string;
  page?: string;
  source?: string;
  campaign?: string;
};

export async function sendToSheet(row: SheetRow) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK;
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      // Apps Script reads the body as text; a JSON content type triggers a preflight it can't answer.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token: process.env.GOOGLE_SHEET_TOKEN ?? "", ...row }),
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) console.error("Sheet write failed", res.status);
  } catch (e) {
    console.error("Sheet write failed", e);
  }
}

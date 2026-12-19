import "server-only";

/**
 * Sends each website lead to the Paw Lounge CRM, where it lands in Leads (and
 * on the Visits calendar once a slot is picked). Off when CRM_LEADS_URL isn't set.
 */
export type CrmLead = {
  leadId: string;
  parentName?: string;
  phone?: string;
  email?: string;
  petName?: string;
  petType?: string;
  petWeight?: string;
  page?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  visitDate?: string; // YYYY-MM-DD, IST
  visitTime?: string; // HH:MM
};

export async function sendToCrm(lead: CrmLead) {
  const url = process.env.CRM_LEADS_URL;
  const secret = process.env.CRM_LEADS_SECRET;
  if (!url || !secret) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-website-secret": secret },
      body: JSON.stringify(lead),
      cache: "no-store",
    });
    if (!res.ok) console.error("CRM lead failed", res.status);
  } catch (e) {
    console.error("CRM lead failed", e);
  }
}

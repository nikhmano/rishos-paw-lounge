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
  breed?: string;
  service?: "boarding" | "daycare";
  stayFrom?: string; // YYYY-MM-DD
  stayTo?: string; // YYYY-MM-DD
  /** What Kuldeep heard, one thing a line. Goes in the lead's note. */
  about?: string;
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
  // Sending twice is safe: the CRM keeps one lead per leadId and pet.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-website-secret": secret },
        body: JSON.stringify(lead),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return;
      console.error("CRM lead failed", res.status);
      if (res.status < 500) return; // asking again won't change the answer
    } catch (e) {
      console.error("CRM lead failed", e);
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1000));
  }
}

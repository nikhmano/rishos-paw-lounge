import "server-only";
import { Resend } from "resend";
import { business, fullAddress, whatsappLink } from "@/content/site";
import { priceList } from "@/content/pricing";

const FROM = process.env.RESEND_FROM ?? "Risho's Paw Lounge <hello@rishospawlounge.pet>";
const TEAM = (process.env.TEAM_NOTIFY_EMAILS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function resend() {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Booking = {
  parentName: string;
  email: string;
  phone: string;
  petName: string;
  petType: string;
  petWeight?: string;
  visitLabel: string;
  source?: string;
};

function priceTable() {
  if (!priceList.length) {
    return `<p style="margin:0 0 16px">Our rates depend on your pet's size and how long they stay, so we'll send you the exact price for ${"{pet}"} on WhatsApp shortly.</p>`;
  }
  const rows = priceList
    .map(
      (r) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #e4dccb">${esc(r.service)}${
          r.note ? `<br><span style="color:#545a74;font-size:13px">${esc(r.note)}</span>` : ""
        }</td><td style="padding:10px 0;border-bottom:1px solid #e4dccb;text-align:right;white-space:nowrap"><strong>${esc(
          r.price,
        )}</strong> <span style="color:#545a74">${esc(r.unit)}</span></td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" style="border-collapse:collapse;margin:0 0 16px;font-size:15px">${rows}</table>`;
}

function parentEmail(b: Booking) {
  const first = esc(b.parentName.split(" ")[0]);
  const pet = esc(b.petName);
  return `<!doctype html><html><body style="margin:0;background:#faf6ee;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#141a3a">
<table role="presentation" width="100%" style="background:#faf6ee;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#1c2c6b;color:#fff;padding:28px 32px">
<div style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f6c11d;font-weight:700">Visit booked</div>
<div style="font-size:26px;line-height:1.2;margin-top:8px;font-family:Georgia,serif">See you and ${pet} on ${esc(b.visitLabel)}</div>
</td></tr>
<tr><td style="padding:28px 32px;font-size:16px;line-height:1.6">
<p style="margin:0 0 16px">Hi ${first},</p>
<p style="margin:0 0 16px">Thanks for booking a visit. It's free and takes about fifteen minutes. Bring ${pet} along so they can sniff around the lawn before their first stay.</p>
<p style="margin:0 0 6px"><strong>Where</strong></p>
<p style="margin:0 0 16px">${esc(fullAddress)}<br><a href="${business.googleMapsUrl}" style="color:#1c2c6b">Open in Google Maps</a></p>
<p style="margin:0 0 6px"><strong>Our rates</strong></p>
${priceTable().replace("{pet}", pet)}
<p style="margin:0 0 6px"><strong>Please bring</strong></p>
<p style="margin:0 0 20px">${pet}'s vaccination card, and any questions about food, medicines or habits.</p>
<p style="margin:0 0 24px"><a href="${whatsappLink(`Hi, I've booked a visit for ${b.petName} on ${b.visitLabel}.`)}" style="display:inline-block;background:#f6c11d;color:#121c4a;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">Need to change the time? Message us</a></p>
<p style="margin:0;color:#545a74;font-size:14px">Risho's Paw Lounge · ${business.phoneDisplay}</p>
</td></tr></table></td></tr></table></body></html>`;
}

function teamEmail(b: Booking) {
  const line = (k: string, v?: string) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#545a74">${k}</td><td><strong>${esc(v)}</strong></td></tr>` : "");
  return `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px">
<h2 style="margin:0 0 12px">New visit: ${esc(b.petName)} (${esc(b.petType)})</h2>
<table>${line("When", b.visitLabel)}${line("Parent", b.parentName)}${line("Phone", b.phone)}${line("Email", b.email)}${line("Weight", b.petWeight)}${line("Source", b.source)}</table>
<p><a href="https://wa.me/${b.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}">Confirm on WhatsApp</a></p></div>`;
}

export async function sendBookingEmails(b: Booking) {
  const client = resend();
  if (!client) {
    console.warn("RESEND_API_KEY not set: booking emails skipped");
    return;
  }
  const jobs: Promise<unknown>[] = [];
  // Visits booked in the chat come without an email address.
  if (b.email) {
    jobs.push(
      client.emails.send({
        from: FROM,
        to: b.email,
        replyTo: TEAM[0],
        subject: `Your visit to Risho's Paw Lounge: ${b.visitLabel}`,
        html: parentEmail(b),
      }),
    );
  }
  if (TEAM.length) {
    jobs.push(
      client.emails.send({
        from: FROM,
        to: TEAM,
        subject: `New visit booked: ${b.petName}, ${b.visitLabel}`,
        html: teamEmail(b),
      }),
    );
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("Resend failed", r.reason);
}

/** Sent the moment a parent leaves their details on the website (step 2), before any visit is picked. */
function thanksEmail(t: { parentName: string; petName: string }) {
  const first = esc(t.parentName.split(" ")[0]);
  const pet = esc(t.petName);
  return `<!doctype html><html><body style="margin:0;background:#faf6ee;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#141a3a">
<table role="presentation" width="100%" style="background:#faf6ee;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#1c2c6b;color:#fff;padding:28px 32px">
<div style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f6c11d;font-weight:700">Thank you</div>
<div style="font-size:26px;line-height:1.2;margin-top:8px;font-family:Georgia,serif">We have received your details</div>
</td></tr>
<tr><td style="padding:28px 32px;font-size:16px;line-height:1.6">
<p style="margin:0 0 16px">Dear ${first},</p>
<p style="margin:0 0 16px">Thank you for your interest in Risho&#39;s Paw Lounge, and for telling us about ${pet}. A member of our team will call you shortly to answer any questions and arrange a time for you to visit.</p>
<p style="margin:0 0 16px">If you would prefer to reach us first, you are welcome to call us on ${esc(business.phoneDisplay)} or send us a message on WhatsApp.</p>
<p style="margin:0 0 24px"><a href="${whatsappLink(`Hello, I have just shared my details on your website about ${t.petName}.`)}" style="display:inline-block;background:#f6c11d;color:#121c4a;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">Message us on WhatsApp</a></p>
<p style="margin:0 0 4px">We look forward to meeting you and ${pet}.</p>
<p style="margin:0 0 20px">Warm regards,<br>The team at Risho&#39;s Paw Lounge</p>
<p style="margin:0;color:#545a74;font-size:14px">${esc(fullAddress)}</p>
</td></tr></table></td></tr></table></body></html>`;
}

export async function sendThanksEmail(t: { parentName: string; email: string; petName: string }) {
  const client = resend();
  if (!client) {
    console.warn("RESEND_API_KEY not set: thank-you email skipped");
    return;
  }
  await client.emails
    .send({
      from: FROM,
      to: t.email,
      replyTo: TEAM[0],
      subject: "Thank you for contacting Risho's Paw Lounge",
      html: thanksEmail(t),
    })
    .catch((e) => console.error("Resend failed", e));
}

/** Sent once the stay is booked and paid: a private link to fill in the pet's details and photo. */
function detailsFormEmail(t: { parentName: string; petName: string; url: string }) {
  const first = esc(t.parentName.split(" ")[0]);
  const pet = esc(t.petName);
  return `<!doctype html><html><body style="margin:0;background:#faf6ee;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#141a3a">
<table role="presentation" width="100%" style="background:#faf6ee;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#1c2c6b;color:#fff;padding:28px 32px">
<div style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f6c11d;font-weight:700">Before ${pet} arrives</div>
<div style="font-size:26px;line-height:1.2;margin-top:8px;font-family:Georgia,serif">Tell us about ${pet}</div>
</td></tr>
<tr><td style="padding:28px 32px;font-size:16px;line-height:1.6">
<p style="margin:0 0 16px">Dear ${first},</p>
<p style="margin:0 0 16px">Thank you for booking ${pet}&#39;s stay with us. So that our team can look after ${pet} properly, please take a few minutes to fill in their details: a photo, food, health, vaccinations and behaviour.</p>
<p style="margin:0 0 24px"><a href="${esc(t.url)}" style="display:inline-block;background:#f6c11d;color:#121c4a;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px">Fill in ${pet}&#39;s details</a></p>
<p style="margin:0 0 16px">If you have any questions, call us on ${esc(business.phoneDisplay)} or reply to this email.</p>
<p style="margin:0 0 20px">Warm regards,<br>The team at Risho&#39;s Paw Lounge</p>
<p style="margin:0;color:#545a74;font-size:14px">${esc(fullAddress)}</p>
</td></tr></table></td></tr></table></body></html>`;
}

export async function sendDetailsFormEmail(t: { parentName: string; email: string; petName: string; url: string }) {
  const client = resend();
  if (!client) {
    console.warn("RESEND_API_KEY not set: details form email skipped");
    return;
  }
  await client.emails
    .send({
      from: FROM,
      to: t.email,
      replyTo: TEAM[0],
      subject: `Please tell us about ${t.petName} before their stay`,
      html: detailsFormEmail(t),
    })
    .catch((e) => console.error("Resend failed", e));
}

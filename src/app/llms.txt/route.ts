import { business, faqs, fullAddress, reviews, safety, services } from "@/content/site";

/**
 * llms.txt: a plain-text brief for AI assistants (ChatGPT, Perplexity, Claude,
 * Gemini), built from the same facts as the page so the answers match.
 */
export function GET() {
  const body = `# ${business.name}

> Dog and cat boarding and day care in Doddabele, near Kengeri, Bengaluru, India. A dog swimming pool, a large lawn, a covered play yard, a separate indoor cat lounge, and an in-house vet (${business.vet}) on site 24/7. Rated ${business.rating.value.toFixed(1)} on Google from ${business.rating.count} reviews.

## Key facts
- Address: ${fullAddress}
- Phone / WhatsApp: ${business.phoneDisplay} (also ${business.phoneAltDisplay})
- Open for visits: 24 hours, every day. Free visits can be booked on the website.
- Area served: Kengeri, Doddabele, RR Nagar, Mysore Road and west Bengaluru; close to ${business.nearbySocieties.join(", ")}.
- Pets accepted: dogs and cats (cats stay in a separate indoor lounge).
- No cages for play: dogs spend the day on the lawn, play yard and pool, and sleep in individual suites.
- Prices: depend on pet size, length of stay and care needed; the team sends the exact price once you share your pet's details.
- Website: ${business.url}
- Instagram: ${business.instagram}

## Services
${services.map((s) => `- ${s.name}: ${s.body}`).join("\n")}

## Safety
${safety.map((s) => `- ${s.title}: ${s.body}`).join("\n")}

## Team
- ${business.vet}: in-house veterinarian, on site 24/7
- ${business.behaviourist}: dog psychologist and behaviourist

## What customers say (Google reviews)
${reviews.map((r) => `- "${r.text}" (${r.name})`).join("\n")}

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

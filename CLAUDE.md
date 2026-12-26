@AGENTS.md

# Risho's Paw Lounge: project memory

## Working rules (from the owner)
- Address the user as "Sir".
- Announce every process before doing it, e.g. 'Now I am going to hire the "Naming Agent"'.
- No AI slop. Nothing may look AI-made. Bar: 21st.dev quality, premium hospitality feel.
- All code is saved to Git + GitHub.
- Never invent facts, prices, reviews or staff details. Unknowns are asked, not guessed.

## The client
Pet boarding and day care at Sanjeevini Farms, Bluejay Ardley, Doddabele (Kengeri), Bengaluru 560060.
Pool, big lawn, covered play yard, kennel-hall suites, separate cat lounge, in-house vet Dr Poornima (24/7),
behaviourist Randhir Maney. Opened around Oct 2026. 5.0 on Google (24 reviews). Visits 24/7.
Nearby societies: Provident Sunworth City, Provident Equinox, VBHC, Bluejay, Good Earth.

## The deal
Three sites + SEO + AEO. Retainer depends on leads. Month-1 target: **45 booked free visits**.
A lead counts only when a visit slot is booked (`status: visit_booked`, `bookedAt` set).
Traffic: Meta ads, ₹1,200/day. Prices are private: emailed only after booking.

## Architecture
One Next.js 16 app hosts all three sites so every lead lands in one CRM with one Pixel.
- Site 1, long scroll: `/` (src/app/page.tsx, sections in src/components/site/)
- Site 2, opt-in form: planned as its own route (e.g. /free-visit)
- Site 3, VSL: planned as its own route (e.g. /watch)
- Pass `page="<route>"` to `<BookingForm>` so the CRM shows which site produced the lead.

Facts live in ONE place: `src/content/site.ts`. The page, JSON-LD (`src/content/schema.ts`),
`/llms.txt` and the FAQ all read from it. Change a fact there, never inline.
Price list for the email: `src/content/pricing.ts` (empty until the client supplies prices).

### Lead flow
1. Step 1 (pet) is client-side only.
2. Step 2 (contact) → server action `saveDetails` → Convex `leads.saveDetails` (status `details`)
   → Meta CAPI `Lead`. Partial leads appear in the CRM as "To call back".
3. Step 3 (slot) → `bookVisit` → Convex `leads.bookVisit` (status `visit_booked`) → Meta CAPI `Schedule`
   + Resend emails (parent + team). Browser Pixel fires the same events with the same eventID (dedup).
- Convex functions require `LEADS_SERVER_SECRET`; the browser never talks to Convex directly.
- UTM tags + fbclid are captured on landing (sessionStorage) and stored with the lead.

The home page chat assistant is called **Kulu** (`src/components/chat/`, `src/content/kulu*`). Kuldeep is a real person on the team, not the bot.

### CRM + Lounge manager
`/crm` is the front door: pick CRM (`/crm/leads`) or Pet management (`/crm/lounge` Today, `/crm/guests`, `/crm/bookings`).
Pitch-black theme (Attio-like): colours are `--a-*` tokens on `.admin` in globals.css; never hard-code greys there. One sheet engine for every table:
`src/components/crm/data-grid.tsx` (Sheets-style sort, filter by values/condition, search, hide/resize columns,
cell select + copy, CSV). Convex tables: `pets`, `stays` (suite clash check), `careLogs` in `convex/lounge.ts`.
Team sign-in (`/crm/sign-in`): pick a name from `src/components/crm/team.ts`, type the shared `CRM_PASSWORD`;
a signed cookie (`src/lib/server/staff.ts`, secret `CRM_SESSION_SECRET` or `LEADS_SERVER_SECRET`).
Kuldeep and Nikhilesh (`full: true`) see earnings, the CRM and booking money; the server strips money for everyone else.
Never show the word "admin" on screen.
Phone first: the team always gets a phone-width app with bottom tabs (even on a laptop); Kuldeep and Nikhilesh get
the same on a phone and a sidebar + sheets on a laptop. Screens size by the frame (`@container`, `@3xl:` = wide), not the window.
The back office is a PWA (not an app-store app): manifest `src/app/crm/app.webmanifest/route.ts`, icons in
`public/lounge-app/`, service worker `public/lounge-sw.js` (scope /crm). Before anything (sign-in included), `install-gate.tsx` lets people in only from the installed app
(a browser tab gets install steps; locally `localStorage.setItem("rpl-dev-browser","1")` skips it under next dev).
After sign-in, `notification-gate.tsx`
keeps everyone out until notifications are allowed (iPhone: must be added to the home screen first).

## Stack notes
- Next.js 16: Cache Components are ON. Anything per-request (Date.now, auth, DB reads) must sit
  under `<Suspense>` after `await connection()`. No middleware (Clerk was removed; the team signs in with the shared password).
- Read `node_modules/next/dist/docs/` and `node_modules/convex/docs/` before using an API.
- Tailwind v4 + shadcn (base-nova). Brand tokens in `src/app/globals.css`
  (navy #1c2c6b, sun #f6c11d, cream #faf6ee). Fonts: Fraunces (display), Figtree (body).
- One button family: `.btn` + `.btn-sun | .btn-navy | .btn-ghost`.
- Not used on Site 1 by decision: Razorpay, Clerk billing, ElevenLabs (nothing to pay or hear).

## Run locally
```
npm install
CONVEX_AGENT_MODE=anonymous npx convex dev   # local DB on :3210
npm run dev
```

## Open items from the client
- Real price list, logo files (SVG), founder's name, high-res photo originals.
- Google Business Profile still shows "Closes 7 PM"; site says visits 24/7. Align them.
- Meta Pixel ID + CAPI token, Resend key + verified domain, Clerk keys, production Convex.
- Hosting: Vercel (Cloudflare/OpenNext failed: Cache Components unsupported). Domain rishospawlounge.pet at GoDaddy. Live Convex: cool-fly-266 (prod), tame-salmon-999 (cloud dev).

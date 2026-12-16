# Site 1: Long-scroll page, plan for approval

Client: Risho's Paw Lounge, Kengeri, Bengaluru
Goal: 45 booked free visits in month 1, from Meta ads at ₹1,200/day (about ₹36,000 a month)

## 1. The idea the page is built on

The people we want live in the two big societies next door. Their dogs live in flats, and their real fear is that boarding means a cage. So the whole page answers one question: **"Will my pet be happy and safe here?"** It answers with proof, not adjectives: the pool, the lawn, the 24/7 vet, 24 five-star reviews, and real photos.

Working headline: **"A pool, a lawn and a vet on site. Ten minutes from home."** (I'll write 3 options once you confirm the facts in section 6.)

The one action on the page: **Book a free visit.** Every button leads to the same form.

## 2. The funnel

1. Meta ad (Reel of the pool and lawn) opens the page.
2. The visitor scrolls, sees proof, and taps "Book a free visit".
3. A 3-step form, pet first, because people finish a form more often once they've started talking about their pet:
   - Step 1: pet name, pet type (dog, cat, other); if dog, approx weight
   - Step 2: parent name, phone, email
   - Step 3: pick a visit date and time slot
4. A thank-you screen confirms the slot. An email (Resend) sends the confirmation and the price list. A "Chat on WhatsApp" button follows.
5. The lead lands in the CRM with its status: New, Visit booked, Visited, Booked a stay, No-show.

Why step 3 matters: you are paid on **booked appointments**, so the form has to end in a booked slot. Without it you only get enquiries, and the client could argue those don't count.

## 3. Page sections, top to bottom

1. **Hero.** Full-bleed real photo (pool and lawn), the headline, "5.0 ★ from 24 Google reviews", and the CTA. On mobile a CTA bar stays pinned to the bottom of the screen, because 90%+ of Meta traffic is on phones.
2. **Review strip.** Short real quotes scrolling slowly, with first name and pet name ("Oreo's family").
3. **Not a cage.** Flat life vs a day at Risho's, using the photos of the lawn and play yard.
4. **The place.** A bento grid: pool, lawn, play yard, kennel hall, cat patio, vet room. Real photos only.
5. **A day here.** A timeline from 7:00 walk to 22:00 lights out that pins and fills as you scroll.
6. **The people.** The owner, Dr Poornima (24/7 in-house vet), and Randhir Maney (behaviourist), with their real photos.
7. **Safety, in writing.** Vaccinations, size and temperament groups, someone on site overnight, instant updates.
8. **Reviews wall.** The Google rating plus 6–8 full reviews, linked to Google.
9. **How the free visit works.** 3 steps, then the form inline.
10. **"Ask your favourite AI about us."** Buttons open ChatGPT, Perplexity, Gemini and Claude with the question already typed in ("Is Risho's Paw Lounge in Kengeri a good place to board my dog?"). Below them, the real FAQ answers in plain text, because AI tools can only repeat what the page actually says.
11. **Find us.** Map, address, hours, and one last CTA.

## 4. Design direction

- Colours from the building itself: navy, sunflower yellow, white, with warm off-white instead of pure white so it feels calm and premium, not like a kids' site.
- Type: a confident rounded display face for headlines (echoing the "PLAY. RUN. WAG. REPEAT." mural) and a clean sans for body text.
- Motion: one strong hero entrance, the pinned day timeline, gentle reveals. Nothing that slows the page on a mid-range Android phone.
- Paw prints and blob shapes used sparingly, as they are on the walls, not on every card.
- Target: Lighthouse 90+ on mobile and a page under ~1.5 s on 4G. Meta charges you for clicks that leave before the page loads.

## 5. SEO, AEO and tracking

- **Schema:** LocalBusiness (PetBoarding/AnimalShelter-style), AggregateRating, Review, FAQPage, Person (vet), with the exact address and opening hours. The current site has none of this.
- **Local SEO:** title, headings and copy aimed at "pet boarding in Kengeri", "dog boarding near RR Nagar / Mysore Road", "dog daycare with swimming pool Bangalore". Google Business Profile categories and posts aligned to match.
- **AEO:** clear question-and-answer copy, `llms.txt`, sitemap, and open access for AI crawlers in robots.txt.
- **Meta Pixel + Conversions API** (server-side, so iPhone users still get counted), de-duplicated. Events: PageView, ViewContent, `Lead` (form step 2), `Schedule` (visit booked). Ads optimise on `Lead` first, then move to `Schedule` once there are about 50 a week.
- **CRM dashboard** behind Clerk login, so you can show the client exact lead counts and sources (UTM tags from each ad).

## 6. Stack, and what I'd leave out of Site 1

Used: Next.js + React + TypeScript, Tailwind + shadcn/ui, 21st.dev components (restyled, not pasted), Convex (leads + CRM), Clerk (CRM login only), Resend (emails), Cloudflare (hosting), GitHub, CLAUDE.md.

Not used on Site 1: **Razorpay**, **Clerk billing** and **ElevenLabs**. Nothing is paid for or spoken on this page, and every extra script slows the page and costs you leads. They can come in on Site 3 (VSL) if needed.

## 7. Honest numbers

At ₹36,000 a month, Bengaluru local-service leads on Meta typically cost in the low-to-mid hundreds of rupees. That points to roughly 70–150 form leads a month, of which some share book a slot. **45 booked visits is realistic but not guaranteed.** The biggest levers are the ad creative and how fast the team confirms visits, not only the page. This is an estimate, not a promise.

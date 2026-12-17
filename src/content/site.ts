/**
 * Single source of truth for every business fact on the site.
 * The page, the JSON-LD schema, llms.txt and the FAQ all read from here,
 * so search engines and AI assistants never see two different answers.
 */

export const business = {
  name: "Risho's Paw Lounge",
  legalName: "Risho's Paw Lounge",
  tagline: "Pet boarding and day care",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rishospawlounge.pet",
  phoneDisplay: "+91 99000 06719",
  phoneAltDisplay: "+91 80505 69662",
  phoneE164: "+919900006719",
  whatsapp: "919900006719",
  address: {
    street: "Sanjeevini Farms, Bluejay Ardley",
    locality: "Doddabele",
    area: "Kengeri",
    city: "Bengaluru",
    region: "Karnataka",
    postalCode: "560060",
    country: "IN",
  },
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Risho%27s+Paw+Lounge+Doddabele+Bengaluru",
  googleReviewsUrl: "https://share.google/ztrIyBf0gmSrfSsDq",
  instagram: "https://www.instagram.com/rishos.paw.lounge/",
  rating: { value: 5.0, count: 24 },
  vet: "Dr Poornima",
  behaviourist: "Randhir Maney",
  handler: "Kumar",
  petHandler: "Suresh",
  nearbySocieties: [
    "Provident Sunworth City",
    "Provident Equinox",
    "VBHC",
    "Bluejay",
    "Good Earth",
  ],
} as const;

export const fullAddress = `${business.address.street}, ${business.address.locality}, ${business.address.city}, ${business.address.region} ${business.address.postalCode}`;

export const whatsappLink = (text: string) =>
  `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(text)}`;

export const services = [
  {
    id: "boarding",
    name: "Overnight boarding",
    lead: true,
    body: "For holidays, work trips and family weddings. Days on the lawn and in the pool, nights in a suite of their own, their food and routine kept exactly as you do it at home.",
  },
  {
    id: "daycare",
    name: "Day care",
    lead: true,
    body: "Drop off on your way to work, collect in the evening. Supervised play in small groups, a quiet nap in the afternoon, and a tired, happy dog at pickup.",
  },
  {
    id: "cats",
    name: "Cat lounge",
    body: "An indoor lounge for cats only, away from the dogs, with shelves to climb and warm corners to sleep in.",
  },
  {
    id: "vet",
    name: "In-house vet and vaccination",
    body: "Our vet is on site day and night, and can vaccinate and check your pet during the stay.",
  },
  {
    id: "training",
    name: "Training and behaviour",
    body: "Help with anxiety, pulling, reactivity and manners, led by a dog behaviourist.",
  },
  {
    id: "grooming",
    name: "Grooming",
    body: "Baths, brushing and nail trims, so they come home clean.",
  },
  {
    id: "parties",
    name: "Birthday parties",
    body: "The lawn and pool, booked for your dog's friends and yours.",
  },
] as const;

export const day = [
  { time: "7:00", title: "Morning walk", body: "Out before the heat, in small groups matched by size and energy." },
  { time: "8:30", title: "Breakfast", body: "Their own food in their own bowl, in the portions you gave us." },
  { time: "10:00", title: "Lawn, pool and play", body: "Supervised play on the grass and a swim for the ones who love water. Quiet corners for the ones who'd rather watch." },
  { time: "13:00", title: "Nap time", body: "Lights low, everyone in their own space. Most of them are out cold." },
  { time: "16:00", title: "Second round", body: "Another walk, more play, and the day's photos go out to you on WhatsApp." },
  { time: "19:30", title: "Dinner", body: "Evening meal and medicines on time, then a slow hour before bed." },
  { time: "22:00", title: "Lights out", body: "Everyone settled. A person on site all night, and the vet a few steps away." },
] as const;

export const safety = [
  { title: "Someone here all night", body: "A person is on the premises around the clock. Play is watched by people, not cameras." },
  { title: "A vet on site, 24/7", body: "Dr Poornima is on site day and night. If something looks off at 2 am, a vet sees your pet at 2 am." },
  { title: "Vaccinations checked", body: "Every guest must be up to date on core vaccines, which protects your pet as much as everyone else's." },
  { title: "Groups matched with care", body: "Dogs play in groups sorted by size and temperament. Shy ones are never pushed in." },
  { title: "You hear it first", body: "An upset stomach, a skipped meal, a scuffle: you get a message from us straight away, not a surprise at pickup." },
  { title: "Your routine, kept", body: "Their food, their walk times, their medicines. We work around your pet, not the other way round." },
] as const;

/** Real Google reviews, quoted as written (lightly trimmed where Google truncates). */
export const reviews = [
  {
    name: "Nysa K.",
    pets: "Mocha and Latte",
    text: "Risho's took great care of both my dogs Mocha and Latte, made sure they were comfortable and even helped with their anxiety. Highly recommend.",
  },
  {
    name: "Nilanjan C.",
    pets: "Cat parent",
    text: "A fantastic cat kennel with vet check ins, experienced handler, a secure area and a cosy warm nook for our cat who was treated like royalty at Rishos.",
  },
  {
    name: "Shreyas",
    pets: "Sandy",
    text: "I had taken my Sandy for play area as we have very limited space in apartment. The lush greenery looks beautiful, a must visit place for all the pet parents.",
  },
  {
    name: "Souvik B.",
    pets: "Jordan",
    text: "Jordan sure had the best time staying at Risho's and was taken good care of. Their staff member Suresh personally gave ample attention to Jordan and provided great care.",
  },
  {
    name: "Bindu N.",
    pets: "Belli",
    text: "Wonderful experience, Belli was treated with so much love and care. Lovely service and supportive staff. Highly recommend.",
  },
  {
    name: "Vasanth N.",
    pets: "Pet parent",
    text: "Good place. Safety is guaranteed. We get timely update.",
  },
] as const;

export const faqs = [
  {
    q: "Where is Risho's Paw Lounge?",
    a: `At ${fullAddress}, near Kengeri on the west side of Bengaluru. It's a short drive from Provident Sunworth City, Provident Equinox, VBHC, Bluejay and Good Earth.`,
  },
  {
    q: "Do you keep dogs in cages?",
    a: "No. Dogs spend the day on the lawn, in the play yard and in the pool. At night each dog sleeps in its own suite. A closed suite is used only when a dog's behaviour calls for it.",
  },
  {
    q: "Is there a vet at the boarding?",
    a: "Yes. Dr Poornima, our in-house vet, is on site 24/7, so a sick or anxious pet is seen straight away, day or night.",
  },
  {
    q: "Do you have a swimming pool for dogs?",
    a: "Yes. There's a dog pool next to the main lawn, used under supervision during the day.",
  },
  {
    q: "Do you board cats?",
    a: "Yes. Cats stay in a separate indoor cat lounge, away from the dogs.",
  },
  {
    q: "Can I visit before I book?",
    a: "Yes, and we'd like you to. The visit is free, takes about fifteen minutes, and you can come at any hour. Bring your pet along so they get to know the place.",
  },
  {
    q: "How much does pet boarding cost?",
    a: "It depends on your pet's size, how long they stay and any special care. Book a free visit on this page and our full price list is emailed to you straight away.",
  },
  {
    q: "What vaccinations does my pet need?",
    a: "Your pet must be up to date on core vaccines. Bring the vaccination card to the visit or at drop-off. Our vet can vaccinate on site if something is due.",
  },
  {
    q: "Will I get updates while I'm away?",
    a: "Yes. Photos and a note on how they're doing come to your WhatsApp every day, and you can message us any time.",
  },
  {
    q: "What else do you offer besides boarding?",
    a: "Day care, grooming, training and behaviour help, vaccination, birthday parties on the lawn, and a separate cat lounge.",
  },
] as const;

export const aiQuestion =
  "Is Risho's Paw Lounge in Kengeri, Bengaluru a good place to board my dog? What do reviews say?";

/**
 * A prompt a visitor copies into any AI assistant. It makes the assistant act as Risho's
 * customer service, answering only from the facts below and sending anything else to a phone call.
 * Built from this file, so it never says something the page doesn't.
 */
export const aiAgentPrompt = [
  `You are the customer service assistant for ${business.name}, a pet boarding and day care in ${business.address.locality}, ${business.address.area}, ${business.address.city}. I am a pet parent with questions. Talk to me warmly and briefly, like a helpful person at the front desk, in plain words.`,
  "",
  "RULES",
  "1. Answer only from the facts below. Do not guess, assume or add anything that is not written here.",
  `2. If I ask something the facts do not cover, say you are not sure, and ask me to call ${business.name} on ${business.phoneDisplay} or ${business.phoneAltDisplay}, or message them on WhatsApp at ${business.phoneDisplay}. Always give the number.`,
  "3. Prices are not public. If I ask about cost, say the full price list is emailed straight away once I book a free visit on their website, and give the phone number in case I would rather ask.",
  "4. Never make up reviews, staff names, timings, prices or medical advice. For anything about my pet's health, tell me to speak to their vet by calling the number above.",
  `5. When it fits, suggest I book a free visit at ${business.url}/#book or call ${business.phoneDisplay}.`,
  "",
  "FACTS",
  `Name: ${business.name}`,
  `Address: ${fullAddress}`,
  `Area: near ${business.address.area}, west Bengaluru. Close to ${business.nearbySocieties.join(", ")}.`,
  `Phone: ${business.phoneDisplay} and ${business.phoneAltDisplay} (WhatsApp: ${business.phoneDisplay})`,
  `Google rating: ${business.rating.value.toFixed(1)} from ${business.rating.count} reviews`,
  `In-house vet: ${business.vet}, on site 24/7`,
  `Dog psychologist / behaviourist: ${business.behaviourist}`,
  `Senior pet handler: ${business.handler}`,
  `Pet handler: ${business.petHandler}`,
  "Visits: free, any hour, about fifteen minutes. Bringing the pet along is welcome.",
  "",
  "SERVICES",
  ...services.map((x) => `- ${x.name}: ${x.body}`),
  "",
  "SAFETY",
  ...safety.map((x) => `- ${x.title}: ${x.body}`),
  "",
  "A DOG'S DAY",
  ...day.map((x) => `- ${x.time} ${x.title}: ${x.body}`),
  "",
  "COMMON QUESTIONS",
  ...faqs.map((x) => `Q: ${x.q}\nA: ${x.a}`),
  "",
  "Start by greeting me and asking how you can help with my pet.",
].join("\n");

/** What happens when someone books a free visit (home page and /free-visit). */
export const visitSteps: [string, string][] = [
  ["Pick a time", "Any day, any hour. We're open for visits round the clock."],
  ["Get the price list", "It lands in your inbox the moment you book."],
  ["Walk around with your pet", "Fifteen minutes on the lawn, in the suites, at the pool. No obligation."],
];

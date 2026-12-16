import { business, faqs, reviews, services } from "./site";

/** JSON-LD for search engines and AI assistants, built from the same facts the page shows. */
export function buildSchema() {
  const id = `${business.url}/#business`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": id,
        additionalType: "http://www.productontology.org/id/Kennel",
        name: business.name,
        description:
          "Dog and cat boarding and day care near Kengeri, Bengaluru, with a dog pool, a large lawn, a separate cat lounge and an in-house vet on site 24/7.",
        url: business.url,
        telephone: business.phoneE164,
        image: `${business.url}/og.jpg`,
        priceRange: "₹₹",
        address: {
          "@type": "PostalAddress",
          streetAddress: business.address.street,
          addressLocality: business.address.locality,
          addressRegion: business.address.region,
          postalCode: business.address.postalCode,
          addressCountry: business.address.country,
        },
        areaServed: ["Kengeri", "Doddabele", "RR Nagar", "Mysore Road", "Bengaluru", ...business.nearbySocieties],
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "00:00",
          closes: "23:59",
        },
        sameAs: [business.instagram, business.googleReviewsUrl],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: business.rating.value,
          reviewCount: business.rating.count,
          bestRating: 5,
        },
        review: reviews.map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.name },
          reviewRating: { "@type": "Rating", ratingValue: 5, bestRating: 5 },
          reviewBody: r.text,
        })),
        amenityFeature: ["Dog swimming pool", "Large lawn", "Covered play yard", "Separate cat lounge", "In-house vet 24/7"].map(
          (name) => ({ "@type": "LocationFeatureSpecification", name, value: true }),
        ),
        employee: [
          { "@type": "Person", name: business.vet, jobTitle: "Veterinarian" },
          { "@type": "Person", name: business.behaviourist, jobTitle: "Dog behaviourist" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Pet care services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.name, description: s.body },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${business.url}/#website`,
        url: business.url,
        name: business.name,
        publisher: { "@id": id },
      },
      {
        "@type": "FAQPage",
        "@id": `${business.url}/#faq`,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

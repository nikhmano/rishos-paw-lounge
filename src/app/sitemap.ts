import type { MetadataRoute } from "next";
import { business } from "@/content/site";
import { breedHref, breeds } from "@/content/breeds";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${business.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${business.url}/llms.txt`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${business.url}/know-your-pet`, changeFrequency: "monthly", priority: 0.7 },
    ...breeds.map((b) => ({ url: `${business.url}${breedHref(b)}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${business.url}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}

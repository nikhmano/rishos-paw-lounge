import type { MetadataRoute } from "next";
import { business } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${business.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${business.url}/llms.txt`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${business.url}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}

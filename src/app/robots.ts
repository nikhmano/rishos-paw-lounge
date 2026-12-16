import type { MetadataRoute } from "next";
import { business } from "@/content/site";

/** Search engines and AI assistants are welcome; the CRM is not for anyone. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/crm", "/crm/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Named explicitly so AI answer engines can cite the business.
      ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended", "Applebot-Extended", "Bingbot"].map(
        (userAgent) => ({ userAgent, allow: "/", disallow }),
      ),
    ],
    sitemap: `${business.url}/sitemap.xml`,
    host: business.url,
  };
}

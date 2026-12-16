# Risho's Paw Lounge: websites

Lead-generation sites for Risho's Paw Lounge, pet boarding and day care in Doddabele, Kengeri, Bengaluru.

- `/`: Site 1, the long-scroll page
- `/crm`: leads dashboard (Clerk login)
- `/llms.txt`, `/sitemap.xml`, `/robots.txt`: search and AI discovery

## Setup

```bash
npm install
cp .env.example .env.local      # fill in the keys you have
CONVEX_AGENT_MODE=anonymous npx convex dev   # local database
npm run dev
```

Every key is optional in development: without Meta, Resend or Clerk keys the site still works,
and it simply skips tracking, emails or the CRM login.

See `CLAUDE.md` for the architecture, lead flow and open items.

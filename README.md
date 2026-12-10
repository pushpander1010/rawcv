# rawcv

Free AI resume builder, ATS guidance, job-description matching, chat editing, cover letters, and PDF/Word/text export. No accounts or payments.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS
- OpenCode Zen for AI inference
- Puppeteer + matching Sparticuz Chromium for selectable-text PDFs
- MuPDF/Mammoth for PDF/DOCX text extraction
- Upstash Redis for distributed burst and daily rate limits
- Vercel Analytics and consent-gated Google AdSense

## Run locally

```bash
npm ci
cp .env.example .env.local
# Fill in the required provider keys
npm run dev
```

Open http://localhost:3000. Production-mode verification uses:

```bash
npm run build
npm start
```

## Quality gates

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm audit
```

CI runs the same checks on pushes and pull requests. Tests cover every article and role canonical/title, sitemap integrity, all 19 resume renderers, rate limits, origin checks, and webhook validation.

## Content and theme sources

- `data/articles.tsx` — article content, listing metadata, ISO dates, and social titles
- `data/roles.ts` — role examples and guides
- `data/themes.ts` — all 19 theme cards, gallery copy, colors, and best-for labels
- `lib/theme-renderer.ts` — the single renderer used by preview and PDF
- `app/sitemap.ts` — sitemap generated from the shared content sources

Edit those sources rather than duplicating counts or metadata across pages.

## Security configuration

Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in production. Without them, only per-instance in-memory limiting is available. AI/PDF routes also enforce same-origin browser requests and daily quotas.

`RESEND_WEBHOOK_SECRET` is required for `/api/events`; signatures are verified against the raw request body. `/api/indexnow` requires `INDEXNOW_ADMIN_SECRET` in production.

## IndexNow

After deploying, run `npm run indexnow` with `INDEXNOW_KEY` set. The script submits the current canonical sitemap URLs directly to IndexNow.

## Deployment

The site deploys to Vercel. Keep the production environment variables in sync with `.env.example`, run all quality gates, push to `main`, then verify `https://www.rawcv.com/sitemap.xml`, one blog article, one role example, the builder at mobile width, and a real PDF export.

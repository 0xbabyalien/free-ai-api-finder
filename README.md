# Free AI API Finder

**Discover. Verify. Monitor.**

Free AI API Finder is an open-source AI API intelligence engine. It discovers AI model catalogs and API providers from public sources, normalizes their metadata, stores crawl history, and exposes a searchable REST API and dashboard.

> A listing is not a guarantee that an API is free, unlimited, or currently available. Pricing and access labels include evidence and verification status so users can make informed decisions.

## Features

- Modular source adapters: add or remove crawlers independently.
- Public-source discovery: OpenRouter model catalog, Hugging Face model catalog, models.dev provider catalog, and GitHub repository search.
- Pricing classification: `free`, `free_tier`, `trial`, `paid`, or `unknown`.
- Evidence tracking: source URL, observation time, and confidence.
- SQLite persistence: no external database or API key required.
- Crawl history and provider change snapshots.
- Optional endpoint health checks (only for explicitly configured public API base URLs).
- Search/filter REST API and responsive dashboard.
- Scheduled crawling with `node-cron`.
- MIT licensed.

## Requirements

- Node.js 20.11+
- npm
- Internet access from the machine running the crawler

## Quick start

```bash
git clone https://github.com/YOUR_USERNAME/free-ai-api-finder.git
cd free-ai-api-finder
npm install
cp .env.example .env
npm run db:init
npm start
```

Open `http://localhost:3000`.

Run a crawl manually:

```bash
npm run crawl
```

No API key is required for the default public sources. `GITHUB_TOKEN` is optional and only increases GitHub API rate limits.

## Repository structure

```text
free-ai-api-finder/
├── public/                 # Dashboard assets
├── data/                   # SQLite database (ignored by Git)
├── scripts/                # CLI commands
├── src/
│   ├── crawler/
│   │   ├── sources/         # One adapter per public source
│   │   ├── index.js         # Crawl orchestration
│   │   └── normalize.js     # Common provider schema
│   ├── db/                  # SQLite schema and repository
│   ├── services/            # Pricing classifier and health monitor
│   ├── config.js
│   └── index.js             # Express app and scheduler
├── tests/
└── README.md
```

## Pricing labels

| Label | Meaning |
|---|---|
| `free` | A source explicitly reports zero price for the relevant model/API at observation time. |
| `free_tier` | Provider advertises a limited free plan or quota. |
| `trial` | Temporary credits or trial access are advertised. |
| `paid` | Pricing data indicates paid usage. |
| `unknown` | Pricing has not been reliably established. |

The crawler does not infer free hosted inference from an open model's license or downloadable weights.

## API endpoints

- `GET /api/health` – service health.
- `GET /api/stats` – provider and crawl statistics.
- `GET /api/providers` – list providers. Query params: `q`, `category`, `pricing`, `limit`, `offset`.
- `GET /api/providers/:id` – provider details and latest evidence.
- `GET /api/crawls` – recent crawl runs.
- `POST /api/crawl` – start a crawl (local/self-hosted use; protect this endpoint before public deployment).

Example:

```bash
curl "http://localhost:3000/api/providers?pricing=free&limit=20"
```

## Add a crawler source

Create a file under `src/crawler/sources/` exporting a `name` and an async `crawl()` function returning normalized provider objects. Register it in `src/crawler/index.js`.

Each source must:
- Respect the source's terms, robots policy, and rate limits.
- Prefer official APIs/catalogs over scraping pages.
- Set a truthful pricing label and attach evidence.
- Never collect API secrets or bypass authentication/paywalls.
- Use request timeouts and bounded result counts.

## Security and responsible crawling

- This application does not store provider API keys.
- It does not bypass paywalls, login walls, CAPTCHA, or access controls.
- Only public catalogs and public metadata are crawled.
- Endpoint checks are disabled unless an endpoint is explicitly configured in a provider record.
- Before a public deployment, protect `POST /api/crawl` with authentication/rate limiting and consider running the crawler as a separate worker.
- Use persistent disk storage. A serverless host with ephemeral filesystem is not suitable for the default SQLite database.

## Deployment

Recommended first deployment: a small Node.js VPS or a platform with persistent disk. GitHub hosts the source code; it does not run the crawler by itself. GitHub Actions can be added later for scheduled crawl jobs, but database persistence needs a deliberate storage strategy.

## Roadmap

- [x] Modular public-source crawler foundation
- [x] SQLite schema and crawl history
- [x] Pricing label model with evidence
- [x] REST API and dashboard
- [ ] More official provider pricing adapters
- [ ] Provider-level API health checks with explicit endpoint allowlist
- [ ] Confidence scoring and review workflow
- [ ] PostgreSQL adapter
- [ ] Public read-only API keys / quotas
- [ ] GitHub Actions crawl workflow

## Contributing

Issues and pull requests are welcome. Please include source evidence for pricing or availability claims.

## Disclaimer

This project is an independent community tool and is not affiliated with the providers it indexes. Provider names and marks belong to their respective owners. Pricing, quotas, model availability, and terms can change without notice.

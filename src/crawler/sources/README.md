# Source adapters

Each adapter exports `{ name, async crawl() }` and returns provider records.
Register adapters in `src/crawler/index.js`. Use official/public sources, timeouts, bounded result counts, and truthful pricing evidence. Never crawl private endpoints or bypass access controls.

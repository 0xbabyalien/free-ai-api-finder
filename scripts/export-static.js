const fs = require("node:fs");
const path = require("node:path");
const store = require("../src/db");

const outDir = path.join(__dirname, "..", "public", "data");
fs.mkdirSync(outDir, { recursive: true });

const stats = store.stats();
const providers = [];
let offset = 0;
const pageSize = 200;

while (true) {
  const batch = store.listProviders({
    q: "",
    category: "all",
    pricing: "all",
    limit: pageSize,
    offset
  });
  if (!Array.isArray(batch) || batch.length === 0) break;
  providers.push(...batch);
  if (batch.length < pageSize) break;
  offset += batch.length;
}

fs.writeFileSync(path.join(outDir, "stats.json"), JSON.stringify({ ...stats, crawlActive: false }, null, 2));
fs.writeFileSync(path.join(outDir, "providers.json"), JSON.stringify({ count: providers.length, providers }, null, 2));

console.log(`Exported ${providers.length} providers to public/data/`);

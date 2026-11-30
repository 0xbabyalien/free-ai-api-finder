const sources = [
  require("./sources/openrouter"),
  require("./sources/huggingface"),
  require("./sources/modelsdev"),
  require("./sources/github")
];
const { normalizeProvider } = require("./normalize");
const store = require("../db");

async function runCrawler() {
  const summary = [];
  for (const source of sources) {
    const runId = store.startRun(source.name);
    try {
      const records = await source.crawl();
      let saved = 0;
      for (const raw of records) {
        const provider = normalizeProvider(raw);
        store.upsertProvider(provider);
        saved++;
      }
      store.finishRun(runId, "success", saved);
      summary.push({ source: source.name, status: "success", records: saved });
    } catch (error) {
      store.finishRun(runId, "failed", 0, error.message);
      summary.push({ source: source.name, status: "failed", records: 0, error: error.message });
      console.error(`[crawler:${source.name}]`, error.message);
    }
  }
  return summary;
}
module.exports = { runCrawler, sources };

const { getJson } = require("../http");
const { normalizeProvider } = require("../normalize");
module.exports = {
  name: "openrouter",
  async crawl() {
    const data = await getJson("https://openrouter.ai/api/v1/models");
    return (data.data || []).slice(0, 500).map(m => {
      const prompt = Number(m.pricing?.prompt);
      const completion = Number(m.pricing?.completion);
      const isFree = Number.isFinite(prompt) && Number.isFinite(completion) && prompt === 0 && completion === 0;
      return normalizeProvider({
        id: `openrouter-${m.id}`, name: m.name || m.id, website: "https://openrouter.ai/",
        docs_url: "https://openrouter.ai/docs", description: m.description || `Model catalog entry: ${m.id}`,
        category: "llm", pricing_status: isFree ? "free" : "paid",
        pricing_note: isFree ? "Prompt and completion prices were zero in the catalog at crawl time." : `Catalog pricing: prompt=${m.pricing?.prompt}, completion=${m.pricing?.completion}.`,
        auth_type: "API key", compatibility: ["OpenAI-compatible"], tags: [m.id, m.architecture?.modality].filter(Boolean),
        source_name: "OpenRouter", source_url: "https://openrouter.ai/api/v1/models",
        confidence: isFree ? 0.9 : 0.85, status: "catalog-listed",
        evidence: { type: "pricing", claim: isFree ? "Catalog reports zero prompt and completion price." : "Catalog reports non-zero price.", url: "https://openrouter.ai/api/v1/models", confidence: 0.9 }
      });
    });
  }
};

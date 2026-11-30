const { getJson } = require("../http");
const { normalizeProvider } = require("../normalize");
module.exports = {
  name: "models.dev",
  async crawl() {
    const data = await getJson("https://models.dev/api.json");
    return Object.entries(data || {}).map(([key, p]) => normalizeProvider({
      id: `modelsdev-${key}`, name: p.name || key,
      website: p.doc || p.url || "https://models.dev/",
      docs_url: p.doc || null,
      description: `Provider catalog entry. ${Object.keys(p.models || {}).length} model(s) listed.`,
      category: "llm", pricing_status: "unknown",
      pricing_note: "Pricing is not inferred from model availability; check the provider's official pricing page.",
      auth_type: p.env?.[0] || "API key", compatibility: [],
      tags: ["provider-catalog", ...Object.values(p.models || {}).slice(0, 4).map(m => m.name).filter(Boolean)],
      source_name: "models.dev", source_url: "https://models.dev/api.json",
      confidence: 0.75, status: "provider-listed",
      evidence: { type: "discovery", claim: "Provider is listed in models.dev catalog.", url: "https://models.dev/api.json", confidence: 0.75 }
    }));
  }
};

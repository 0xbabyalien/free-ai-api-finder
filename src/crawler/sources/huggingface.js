const { getJson } = require("../http");
const { normalizeProvider } = require("../normalize");
module.exports = {
  name: "huggingface",
  async crawl() {
    const data = await getJson("https://huggingface.co/api/models?pipeline_tag=text-generation&sort=downloads&direction=-1&limit=80");
    return data.slice(0, 80).map(m => normalizeProvider({
      id: `hf-${m.id}`, name: m.id, website: `https://huggingface.co/${m.id}`,
      docs_url: "https://huggingface.co/docs/inference-providers/index",
      description: `Public model repository. Downloads: ${m.downloads || 0}. A public model does not imply free hosted inference.`,
      category: "llm", pricing_status: "unknown",
      pricing_note: "Model weights may be openly available; hosted inference pricing must be checked separately.",
      auth_type: "Depends on inference provider", compatibility: ["Hugging Face Hub"],
      tags: ["open-model", ...(m.tags || []).slice(0, 5)],
      source_name: "Hugging Face", source_url: "https://huggingface.co/api/models",
      confidence: 0.65, status: "model-listed",
      evidence: { type: "discovery", claim: "Public text-generation model repository.", url: `https://huggingface.co/${m.id}`, confidence: 0.65 }
    }));
  }
};

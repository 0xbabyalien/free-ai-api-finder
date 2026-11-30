const crypto = require("node:crypto");
const allowedPricing = new Set(["free", "free_tier", "trial", "paid", "unknown"]);
const allowedCategories = new Set(["llm", "inference", "agent", "tools", "dataset", "other"]);
const iso = () => new Date().toISOString();

function stableId(namespace, value) {
  return `${namespace}-${crypto.createHash("sha256").update(String(value)).digest("hex").slice(0, 14)}`;
}
function normalizeProvider(raw) {
  const website = String(raw.website || "").trim();
  let parsed;
  try { parsed = new URL(website); } catch { throw new Error(`Invalid provider website: ${website}`); }
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Provider website must use HTTP(S)");
  const pricing = allowedPricing.has(raw.pricing_status) ? raw.pricing_status : "unknown";
  const category = allowedCategories.has(raw.category) ? raw.category : "other";
  return {
    id: raw.id || stableId(raw.source_name || "provider", parsed.hostname + parsed.pathname),
    name: String(raw.name || parsed.hostname).slice(0, 160),
    website: parsed.toString(),
    docs_url: raw.docs_url || null,
    description: String(raw.description || "").slice(0, 700),
    category,
    pricing_status: pricing,
    pricing_note: String(raw.pricing_note || "Pricing not verified.").slice(0, 500),
    auth_type: String(raw.auth_type || "unknown").slice(0, 80),
    compatibility: Array.isArray(raw.compatibility) ? raw.compatibility.slice(0, 12) : [],
    tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 20) : [],
    source_name: String(raw.source_name || "unknown").slice(0, 100),
    source_url: raw.source_url || website,
    confidence: Math.min(1, Math.max(0, Number(raw.confidence ?? 0.3))),
    status: String(raw.status || "discovered"),
    evidence: raw.evidence || {
      type: "discovery",
      claim: `Discovered in ${raw.source_name || "public source"}`,
      url: raw.source_url || website,
      confidence: raw.confidence ?? 0.3
    }
  };
}
module.exports = { normalizeProvider, stableId, iso };

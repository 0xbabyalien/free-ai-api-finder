const config = require("../../../src/config");
const { getJson } = require("../http");
const { normalizeProvider } = require("../normalize");
module.exports = {
  name: "github",
  async crawl() {
    const headers = config.githubToken ? { authorization: `Bearer ${config.githubToken}` } : {};
    const queries = ["free ai api list in:readme", "free llm api providers in:readme", "ai agent api platform in:readme"];
    const found = [];
    for (const q of queries) {
      const data = await getJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=updated&per_page=15`, headers);
      for (const repo of data.items || []) {
        found.push(normalizeProvider({
          id: `github-${repo.id}`, name: repo.full_name, website: repo.html_url,
          docs_url: repo.html_url, description: repo.description || "Community repository related to AI APIs.",
          category: /agent|framework/i.test(`${repo.name} ${repo.description || ""}`) ? "agent" : "other",
          pricing_status: "unknown",
          pricing_note: "Discovery lead only. Inspect the repository and linked provider terms before classifying pricing.",
          auth_type: "unknown", compatibility: [], tags: ["community-discovery", ...(repo.topics || []).slice(0, 5)],
          source_name: "GitHub Search", source_url: repo.html_url,
          confidence: 0.35, status: "needs-review",
          evidence: { type: "discovery", claim: "Repository matched a public GitHub search query.", url: repo.html_url, confidence: 0.35 }
        }));
      }
    }
    return found;
  }
};

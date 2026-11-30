const config = require("../config");
async function getJson(url, extraHeaders = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": config.userAgent, "accept": "application/json", ...extraHeaders },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
    return await response.json();
  } finally { clearTimeout(timer); }
}
module.exports = { getJson };

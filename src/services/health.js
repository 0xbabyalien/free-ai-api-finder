/**
 * Endpoint probing is deliberately opt-in. Do not probe arbitrary discovered URLs:
 * only pass a provider's explicitly configured public health URL to this function.
 */
async function checkConfiguredEndpoint(url, timeoutMs = 5000) {
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("Only HTTP(S) health URLs are allowed");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(parsed, { method: "HEAD", redirect: "manual", signal: controller.signal });
    return { ok: response.status >= 200 && response.status < 400, status: response.status, checkedAt: new Date().toISOString() };
  } finally { clearTimeout(timer); }
}
module.exports = { checkConfiguredEndpoint };

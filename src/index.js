const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const cron = require("node-cron");
const path = require("node:path");
const config = require("./config");
const store = require("./db");
const { runCrawler } = require("./crawler");

const app = express();
let crawlActive = false;
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "16kb" }));
app.use(morgan("tiny"));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "Free AI API Finder", version: "2.0.0" }));
app.get("/api/stats", (_req, res) => res.json({ ...store.stats(), crawlActive }));
app.get("/api/providers", (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
  const offset = Math.max(0, Number(req.query.offset || 0));
  const providers = store.listProviders({
    q: String(req.query.q || "").slice(0, 100),
    category: String(req.query.category || "all"),
    pricing: String(req.query.pricing || "all"),
    limit, offset
  });
  res.json({ count: providers.length, limit, offset, providers });
});
app.get("/api/providers/:id", (req, res) => {
  const provider = store.getProvider(req.params.id);
  if (!provider) return res.status(404).json({ error: "Provider not found" });
  res.json(provider);
});
app.get("/api/crawls", (_req, res) => res.json({ crawls: store.crawls(30) }));
app.post("/api/crawl", async (_req, res) => {
  if (crawlActive) return res.status(409).json({ error: "Crawler is already running" });
  crawlActive = true;
  res.status(202).json({ message: "Crawl started" });
  try { await runCrawler(); } finally { crawlActive = false; }
});
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "public", "index.html")));

cron.schedule(config.cronSchedule, async () => {
  if (crawlActive) return;
  crawlActive = true;
  try { await runCrawler(); } finally { crawlActive = false; }
});
app.listen(config.port, async () => {
  console.log(`Free AI API Finder listening on http://localhost:${config.port}`);
  if (config.crawlOnStart) {
    crawlActive = true;
    try { await runCrawler(); } finally { crawlActive = false; }
  }
});

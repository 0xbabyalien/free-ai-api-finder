require("dotenv").config();
const path = require("node:path");

module.exports = {
  port: Number(process.env.PORT || 3000),
  databasePath: path.resolve(process.env.DATABASE_PATH || "./data/finder.sqlite"),
  cronSchedule: process.env.CRON_SCHEDULE || "0 */6 * * *",
  crawlOnStart: process.env.CRAWL_ON_START === "true",
  timeoutMs: Math.max(3000, Number(process.env.REQUEST_TIMEOUT_MS || 12000)),
  userAgent: process.env.CRAWLER_USER_AGENT || "FreeAIAPIFinder/2.0",
  githubToken: process.env.GITHUB_TOKEN || ""
};

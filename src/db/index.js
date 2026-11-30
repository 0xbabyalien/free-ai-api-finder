const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
const config = require("../config");
const schema = require("./schema");

fs.mkdirSync(path.dirname(config.databasePath), { recursive: true });
const db = new Database(config.databasePath);
db.pragma("journal_mode = WAL");
db.exec(schema);

function upsertProvider(p) {
  const now = new Date().toISOString();
  const existing = db.prepare("SELECT first_seen_at FROM providers WHERE id = ?").get(p.id);
  db.prepare(`
    INSERT INTO providers (
      id,name,website,docs_url,description,category,pricing_status,pricing_note,
      auth_type,compatibility_json,tags_json,source_name,source_url,confidence,
      status,first_seen_at,last_seen_at,updated_at
    ) VALUES (
      @id,@name,@website,@docs_url,@description,@category,@pricing_status,@pricing_note,
      @auth_type,@compatibility_json,@tags_json,@source_name,@source_url,@confidence,
      @status,@first_seen_at,@last_seen_at,@updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, website=excluded.website, docs_url=excluded.docs_url,
      description=excluded.description, category=excluded.category,
      pricing_status=excluded.pricing_status, pricing_note=excluded.pricing_note,
      auth_type=excluded.auth_type, compatibility_json=excluded.compatibility_json,
      tags_json=excluded.tags_json, source_name=excluded.source_name,
      source_url=excluded.source_url, confidence=MAX(providers.confidence, excluded.confidence),
      status=excluded.status, last_seen_at=excluded.last_seen_at, updated_at=excluded.updated_at
  `).run({
    ...p,
    compatibility_json: JSON.stringify(p.compatibility || []),
    tags_json: JSON.stringify(p.tags || []),
    first_seen_at: existing?.first_seen_at || now,
    last_seen_at: now,
    updated_at: now
  });

  if (p.evidence) {
    db.prepare(`INSERT INTO evidence(provider_id,evidence_type,claim,source_url,observed_at,confidence)
      VALUES (?,?,?,?,?,?)`).run(p.id, p.evidence.type, p.evidence.claim, p.evidence.url || null, now, p.evidence.confidence || p.confidence || 0.3);
  }
}
function startRun(source) {
  const result = db.prepare("INSERT INTO crawl_runs(source_name,started_at,status) VALUES (?,?,'running')")
    .run(source, new Date().toISOString());
  return result.lastInsertRowid;
}
function finishRun(id, status, count, error = null) {
  db.prepare("UPDATE crawl_runs SET finished_at=?,status=?,records_found=?,error_message=? WHERE id=?")
    .run(new Date().toISOString(), status, count, error, id);
}
function listProviders({ q = "", category = "all", pricing = "all", limit = 50, offset = 0 } = {}) {
  const clauses = [];
  const args = [];
  if (q) { clauses.push("(name LIKE ? OR description LIKE ? OR tags_json LIKE ?)"); args.push(`%${q}%`,`%${q}%`,`%${q}%`); }
  if (category !== "all") { clauses.push("category = ?"); args.push(category); }
  if (pricing !== "all") { clauses.push("pricing_status = ?"); args.push(pricing); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM providers ${where} ORDER BY confidence DESC, name ASC LIMIT ? OFFSET ?`)
    .all(...args, limit, offset);
  return rows.map(decodeProvider);
}
function decodeProvider(p) {
  return { ...p, compatibility: JSON.parse(p.compatibility_json || "[]"), tags: JSON.parse(p.tags_json || "[]") };
}
function getProvider(id) {
  const p = db.prepare("SELECT * FROM providers WHERE id=?").get(id);
  if (!p) return null;
  return { ...decodeProvider(p), evidence: db.prepare("SELECT * FROM evidence WHERE provider_id=? ORDER BY observed_at DESC LIMIT 30").all(id) };
}
function stats() {
  return {
    total: db.prepare("SELECT COUNT(*) n FROM providers").get().n,
    free: db.prepare("SELECT COUNT(*) n FROM providers WHERE pricing_status='free'").get().n,
    freeTier: db.prepare("SELECT COUNT(*) n FROM providers WHERE pricing_status='free_tier'").get().n,
    unknown: db.prepare("SELECT COUNT(*) n FROM providers WHERE pricing_status='unknown'").get().n,
    lastCrawl: db.prepare("SELECT MAX(finished_at) value FROM crawl_runs WHERE status='success'").get().value
  };
}
function crawls(limit = 20) {
  return db.prepare("SELECT * FROM crawl_runs ORDER BY id DESC LIMIT ?").all(limit);
}
module.exports = { db, upsertProvider, startRun, finishRun, listProviders, getProvider, stats, crawls };

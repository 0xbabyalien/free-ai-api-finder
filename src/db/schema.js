module.exports = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS providers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  docs_url TEXT,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'other',
  pricing_status TEXT NOT NULL DEFAULT 'unknown',
  pricing_note TEXT,
  auth_type TEXT DEFAULT 'unknown',
  compatibility_json TEXT NOT NULL DEFAULT '[]',
  tags_json TEXT NOT NULL DEFAULT '[]',
  source_name TEXT NOT NULL,
  source_url TEXT,
  confidence REAL NOT NULL DEFAULT 0.3,
  status TEXT NOT NULL DEFAULT 'discovered',
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider_id TEXT NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  evidence_type TEXT NOT NULL,
  claim TEXT NOT NULL,
  source_url TEXT,
  observed_at TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 0.3
);

CREATE TABLE IF NOT EXISTS crawl_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_name TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL,
  records_found INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_providers_category ON providers(category);
CREATE INDEX IF NOT EXISTS idx_providers_pricing ON providers(pricing_status);
CREATE INDEX IF NOT EXISTS idx_evidence_provider ON evidence(provider_id);
`;

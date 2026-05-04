-- Unity Systems WhatsApp Bot - SQLite Schema
-- This database serves as a LOCAL CACHE for Google Sheets data
-- Source of truth: Google Sheets
-- Sync frequency: Every 5 minutes via heartbeat

-- Employee registry (cached from Google Sheets "Employees" tab)
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT UNIQUE NOT NULL,              -- E.164 format: +923001234567
  name TEXT NOT NULL,
  department TEXT,
  role TEXT NOT NULL DEFAULT 'readonly',   -- 'admin' | 'readonly'
  is_active INTEGER NOT NULL DEFAULT 1,    -- 1 = active, 0 = inactive
  created_at TEXT DEFAULT (datetime('now')),
  added_by TEXT,                           -- phone of admin who added them
  synced_at TEXT DEFAULT (datetime('now')) -- last sync from Google Sheets
);

-- Create index for fast phone lookup
CREATE INDEX IF NOT EXISTS idx_employees_phone ON employees(phone);
CREATE INDEX IF NOT EXISTS idx_employees_active ON employees(is_active);

-- Audit log (cached from Google Sheets "AuditLog" tab)
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  response TEXT,
  access_result TEXT,                      -- 'allowed' | 'blocked' | 'SECURITY_ALERT' | etc.
  timestamp TEXT DEFAULT (datetime('now')),
  synced_at TEXT DEFAULT (datetime('now')) -- last sync from Google Sheets
);

-- Create index for fast timestamp queries
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_phone ON audit_log(phone);

-- Knowledge base cache (cached from Google Sheets "KnowledgeBase" tab)
CREATE TABLE IF NOT EXISTS knowledge_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,                  -- HR | IT | Finance | General
  topic TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT,                               -- comma-separated keywords
  last_updated TEXT DEFAULT (datetime('now')),
  synced_at TEXT DEFAULT (datetime('now')) -- last sync from Google Sheets
);

-- Create index for fast topic search
CREATE INDEX IF NOT EXISTS idx_knowledge_category ON knowledge_cache(category);
CREATE INDEX IF NOT EXISTS idx_knowledge_topic ON knowledge_cache(topic);

-- Restrictions (cached from Google Sheets "Restrictions" tab)
CREATE TABLE IF NOT EXISTS restrictions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic TEXT NOT NULL,
  reason TEXT,
  added_by TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  synced_at TEXT DEFAULT (datetime('now')) -- last sync from Google Sheets
);

-- Create index for fast restriction lookup
CREATE INDEX IF NOT EXISTS idx_restrictions_topic ON restrictions(topic);

-- Sync metadata (track last sync time for each table)
CREATE TABLE IF NOT EXISTS sync_metadata (
  table_name TEXT PRIMARY KEY,
  last_sync TEXT DEFAULT (datetime('now')),
  sync_status TEXT DEFAULT 'success',      -- 'success' | 'failed' | 'pending'
  error_message TEXT
);

-- Initialize sync metadata
INSERT OR IGNORE INTO sync_metadata (table_name) VALUES ('employees');
INSERT OR IGNORE INTO sync_metadata (table_name) VALUES ('audit_log');
INSERT OR IGNORE INTO sync_metadata (table_name) VALUES ('knowledge_cache');
INSERT OR IGNORE INTO sync_metadata (table_name) VALUES ('restrictions');

-- Rate limiting table (track query counts per user)
CREATE TABLE IF NOT EXISTS rate_limits (
  phone TEXT PRIMARY KEY,
  query_count INTEGER DEFAULT 0,
  window_start TEXT DEFAULT (datetime('now'))
);

-- Create index for rate limit cleanup
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);

import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Initialize database connection
const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "unity.db");
const db: Database.Database = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma("journal_mode = WAL");

// Initialize schema on first run
const schemaPath = path.join(__dirname, "schema.sql");
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schema);
}

// Employee CRUD operations (cache layer)

export interface Employee {
  id: number;
  phone: string;
  name: string;
  department: string;
  role: "admin" | "readonly";
  is_active: boolean;
  created_at: string;
  added_by: string;
  synced_at: string;
}

/**
 * Check if employee is allowed (active in cache)
 */
export function isEmployeeAllowedCache(phone: string): boolean {
  const row = db
    .prepare("SELECT is_active FROM employees WHERE phone = ? AND is_active = 1")
    .get(phone) as { is_active: number } | undefined;
  return !!row;
}

/**
 * Get employee role from cache
 */
export function getEmployeeRoleCache(phone: string): "admin" | "readonly" | null {
  const row = db
    .prepare("SELECT role FROM employees WHERE phone = ? AND is_active = 1")
    .get(phone) as { role: string } | undefined;
  return (row?.role as "admin" | "readonly") ?? null;
}

/**
 * Get employee by phone from cache
 */
export function getEmployeeByPhoneCache(phone: string): Employee | null {
  const row = db
    .prepare("SELECT * FROM employees WHERE phone = ?")
    .get(phone) as Employee | undefined;
  return row ?? null;
}

/**
 * List all employees from cache
 */
export function listEmployeesCache(): Employee[] {
  return db
    .prepare("SELECT * FROM employees ORDER BY name")
    .all() as Employee[];
}

/**
 * Sync employees from Google Sheets to cache
 */
export function syncEmployeesToCache(employees: Omit<Employee, "id" | "synced_at">[]): void {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO employees (phone, name, department, role, is_active, created_at, added_by, synced_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  const transaction = db.transaction((emps: typeof employees) => {
    for (const emp of emps) {
      insert.run(
        emp.phone,
        emp.name,
        emp.department,
        emp.role,
        emp.is_active ? 1 : 0,
        emp.created_at,
        emp.added_by
      );
    }
  });

  transaction(employees);

  // Update sync metadata
  db.prepare(`
    UPDATE sync_metadata
    SET last_sync = datetime('now'), sync_status = 'success', error_message = NULL
    WHERE table_name = 'employees'
  `).run();
}

/**
 * Get cache age in seconds
 */
export function getCacheAge(tableName: string): number {
  const row = db
    .prepare("SELECT last_sync FROM sync_metadata WHERE table_name = ?")
    .get(tableName) as { last_sync: string } | undefined;

  if (!row) return Infinity;

  const lastSync = new Date(row.last_sync).getTime();
  const now = Date.now();
  return Math.floor((now - lastSync) / 1000);
}

/**
 * Check if cache is stale (older than threshold)
 */
export function isCacheStale(tableName: string, maxAgeMinutes: number = 10): boolean {
  const ageSeconds = getCacheAge(tableName);
  return ageSeconds > maxAgeMinutes * 60;
}

/**
 * Get sync status
 */
export function getSyncStatus(tableName: string): {
  last_sync: string;
  sync_status: string;
  error_message: string | null;
} | null {
  const row = db
    .prepare("SELECT last_sync, sync_status, error_message FROM sync_metadata WHERE table_name = ?")
    .get(tableName) as { last_sync: string; sync_status: string; error_message: string | null } | undefined;
  return row ?? null;
}

/**
 * Update sync status
 */
export function updateSyncStatus(
  tableName: string,
  status: "success" | "failed" | "pending",
  errorMessage?: string
): void {
  db.prepare(`
    UPDATE sync_metadata
    SET last_sync = datetime('now'), sync_status = ?, error_message = ?
    WHERE table_name = ?
  `).run(status, errorMessage ?? null, tableName);
}

/**
 * Rate limiting: Check if user exceeded query limit
 */
export function checkRateLimit(phone: string, maxQueriesPerHour: number = 30): boolean {
  const row = db
    .prepare("SELECT query_count, window_start FROM rate_limits WHERE phone = ?")
    .get(phone) as { query_count: number; window_start: string } | undefined;

  if (!row) {
    // First query, create entry
    db.prepare("INSERT INTO rate_limits (phone, query_count, window_start) VALUES (?, 1, datetime('now'))").run(phone);
    return true; // Allowed
  }

  const windowStart = new Date(row.window_start).getTime();
  const now = Date.now();
  const hourInMs = 60 * 60 * 1000;

  if (now - windowStart > hourInMs) {
    // Window expired, reset
    db.prepare("UPDATE rate_limits SET query_count = 1, window_start = datetime('now') WHERE phone = ?").run(phone);
    return true; // Allowed
  }

  if (row.query_count >= maxQueriesPerHour) {
    return false; // Rate limit exceeded
  }

  // Increment count
  db.prepare("UPDATE rate_limits SET query_count = query_count + 1 WHERE phone = ?").run(phone);
  return true; // Allowed
}

/**
 * Cleanup old rate limit entries (older than 2 hours)
 */
export function cleanupRateLimits(): void {
  db.prepare("DELETE FROM rate_limits WHERE datetime(window_start) < datetime('now', '-2 hours')").run();
}

export { db as default };

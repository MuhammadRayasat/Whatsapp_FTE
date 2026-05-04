import db from "./employees";

export interface AuditLog {
  id: number;
  phone: string;
  message: string;
  response: string | null;
  access_result: string;
  timestamp: string;
  synced_at: string;
}

/**
 * Log query to cache (backup if Sheets fails)
 */
export function logQueryToCache(
  phone: string,
  message: string,
  response: string,
  accessResult: string
): void {
  db.prepare(`
    INSERT INTO audit_log (phone, message, response, access_result, timestamp, synced_at)
    VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(phone, message, response, accessResult);
}

/**
 * Get audit logs from cache
 */
export function getAuditLogsFromCache(limit: number = 10): AuditLog[] {
  return db
    .prepare("SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT ?")
    .all(limit) as AuditLog[];
}

/**
 * Sync audit logs from Google Sheets to cache
 */
export function syncAuditLogsToCache(logs: Omit<AuditLog, "id" | "synced_at">[]): void {
  const insert = db.prepare(`
    INSERT INTO audit_log (phone, message, response, access_result, timestamp, synced_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `);

  const transaction = db.transaction((auditLogs: typeof logs) => {
    // Clear old logs first (keep only last 1000)
    db.prepare("DELETE FROM audit_log WHERE id NOT IN (SELECT id FROM audit_log ORDER BY timestamp DESC LIMIT 1000)").run();

    for (const log of auditLogs) {
      insert.run(
        log.phone,
        log.message,
        log.response,
        log.access_result,
        log.timestamp
      );
    }
  });

  transaction(logs);

  // Update sync metadata
  db.prepare(`
    UPDATE sync_metadata
    SET last_sync = datetime('now'), sync_status = 'success', error_message = NULL
    WHERE table_name = 'audit_log'
  `).run();
}

/**
 * Get audit logs by phone
 */
export function getAuditLogsByPhone(phone: string, limit: number = 10): AuditLog[] {
  return db
    .prepare("SELECT * FROM audit_log WHERE phone = ? ORDER BY timestamp DESC LIMIT ?")
    .all(phone, limit) as AuditLog[];
}

/**
 * Count security alerts in last N hours
 */
export function countSecurityAlerts(hours: number = 1): number {
  const row = db
    .prepare(`
      SELECT COUNT(*) as count
      FROM audit_log
      WHERE access_result = 'SECURITY_ALERT'
      AND datetime(timestamp) > datetime('now', '-' || ? || ' hours')
    `)
    .get(hours) as { count: number };
  return row.count;
}

/**
 * Count blocked attempts from same phone in last N hours
 */
export function countBlockedAttempts(phone: string, hours: number = 1): number {
  const row = db
    .prepare(`
      SELECT COUNT(*) as count
      FROM audit_log
      WHERE phone = ?
      AND access_result = 'blocked'
      AND datetime(timestamp) > datetime('now', '-' || ? || ' hours')
    `)
    .get(phone, hours) as { count: number };
  return row.count;
}

/**
 * Cleanup old audit logs (keep only last 30 days)
 */
export function cleanupOldAuditLogs(): void {
  db.prepare("DELETE FROM audit_log WHERE datetime(timestamp) < datetime('now', '-30 days')").run();
}

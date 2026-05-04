import { readSheet, appendToSheet, isSheetsConfigured } from "./client";
import { syncAuditLogsToCache, type AuditLog } from "../db/audit";

const AUDIT_TAB = "AuditLog";

/**
 * Log query to Google Sheets
 */
export async function logQuery(
  phone: string,
  message: string,
  response: string,
  accessResult: string
): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const timestamp = new Date().toISOString();

  // Truncate long messages
  const truncatedMessage = message.length > 200 ? message.substring(0, 197) + "..." : message;
  const truncatedResponse = response.length > 200 ? response.substring(0, 197) + "..." : response;

  const values = [[timestamp, phone, truncatedMessage, truncatedResponse, accessResult]];

  return await appendToSheet(AUDIT_TAB, values);
}

/**
 * Get audit logs from Google Sheets
 */
export async function getAuditLogs(limit: number = 10): Promise<AuditLog[]> {
  if (!isSheetsConfigured()) {
    return [];
  }

  const rows = await readSheet(AUDIT_TAB);
  if (!rows || rows.length < 2) {
    return [];
  }

  const logs: AuditLog[] = [];

  // Skip header row, get last N entries
  const startIndex = Math.max(1, rows.length - limit);
  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 5) {
      logs.push({
        id: i,
        timestamp: row[0],
        phone: row[1],
        message: row[2],
        response: row[3],
        access_result: row[4],
        synced_at: new Date().toISOString(),
      });
    }
  }

  // Reverse to show newest first
  return logs.reverse();
}

/**
 * Sync audit logs from Google Sheets to local cache
 */
export async function syncAuditLogsFromSheets(): Promise<boolean> {
  try {
    const logs = await getAuditLogs(1000); // Sync last 1000 entries
    if (logs.length === 0) {
      console.warn("⚠️ No audit logs found in Google Sheets");
      return false;
    }

    syncAuditLogsToCache(logs);
    console.log(`✅ Synced ${logs.length} audit logs from Google Sheets to cache`);
    return true;
  } catch (error) {
    console.error("❌ Failed to sync audit logs from Sheets:", error);
    return false;
  }
}

/**
 * Log security alert to Google Sheets
 */
export async function logSecurityAlert(
  phone: string,
  message: string,
  alertType: string
): Promise<boolean> {
  return await logQuery(phone, message, `SECURITY_ALERT: ${alertType}`, "SECURITY_ALERT");
}

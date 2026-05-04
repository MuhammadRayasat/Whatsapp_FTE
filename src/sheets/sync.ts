import { syncEmployeesFromSheets } from "./employees";
import { syncAuditLogsFromSheets } from "./audit";
import { syncKBFromSheets } from "./knowledge";
import { isSheetsConfigured } from "./client";
import { updateSyncStatus } from "../db/employees";

/**
 * Sync all data from Google Sheets to local cache
 */
export async function syncSheetsToLocal(): Promise<{
  success: boolean;
  results: {
    employees: boolean;
    auditLogs: boolean;
    knowledge: boolean;
  };
}> {
  if (!isSheetsConfigured()) {
    console.warn("⚠️ Google Sheets not configured. Skipping sync.");
    return {
      success: false,
      results: {
        employees: false,
        auditLogs: false,
        knowledge: false,
      },
    };
  }

  console.log("🔄 Starting sync from Google Sheets to local cache...");

  const results = {
    employees: false,
    auditLogs: false,
    knowledge: false,
  };

  // Sync employees
  try {
    results.employees = await syncEmployeesFromSheets();
    if (results.employees) {
      updateSyncStatus("employees", "success");
    } else {
      updateSyncStatus("employees", "failed", "No data returned from Sheets");
    }
  } catch (error) {
    console.error("❌ Failed to sync employees:", error);
    updateSyncStatus("employees", "failed", String(error));
  }

  // Sync audit logs
  try {
    results.auditLogs = await syncAuditLogsFromSheets();
    if (results.auditLogs) {
      updateSyncStatus("audit_log", "success");
    } else {
      updateSyncStatus("audit_log", "failed", "No data returned from Sheets");
    }
  } catch (error) {
    console.error("❌ Failed to sync audit logs:", error);
    updateSyncStatus("audit_log", "failed", String(error));
  }

  // Sync knowledge base
  try {
    results.knowledge = await syncKBFromSheets();
    if (results.knowledge) {
      updateSyncStatus("knowledge_cache", "success");
    } else {
      updateSyncStatus("knowledge_cache", "failed", "No data returned from Sheets");
    }
  } catch (error) {
    console.error("❌ Failed to sync knowledge base:", error);
    updateSyncStatus("knowledge_cache", "failed", String(error));
  }

  const success = results.employees || results.auditLogs || results.knowledge;

  if (success) {
    console.log("✅ Sync completed successfully");
  } else {
    console.error("❌ Sync failed for all tables");
  }

  return { success, results };
}

/**
 * Force sync now (manual trigger)
 */
export async function forceSyncNow(): Promise<boolean> {
  console.log("🔄 Force sync triggered...");
  const result = await syncSheetsToLocal();
  return result.success;
}

/**
 * Scheduled sync (called by heartbeat every 5 minutes)
 */
export async function scheduledSync(): Promise<void> {
  if (!isSheetsConfigured()) {
    return;
  }

  console.log("⏰ Scheduled sync starting...");
  await syncSheetsToLocal();
}

/**
 * Get sync summary
 */
export function getSyncSummary(): {
  employees: { lastSync: string; status: string };
  auditLogs: { lastSync: string; status: string };
  knowledge: { lastSync: string; status: string };
} {
  const db = require("../db/employees").default;

  const getStatus = (tableName: string) => {
    const row = db
      .prepare("SELECT last_sync, sync_status FROM sync_metadata WHERE table_name = ?")
      .get(tableName) as { last_sync: string; sync_status: string } | undefined;

    return {
      lastSync: row?.last_sync || "Never",
      status: row?.sync_status || "Unknown",
    };
  };

  return {
    employees: getStatus("employees"),
    auditLogs: getStatus("audit_log"),
    knowledge: getStatus("knowledge_cache"),
  };
}

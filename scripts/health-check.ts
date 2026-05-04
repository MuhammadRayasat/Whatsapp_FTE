import "dotenv/config";
import { testSheetsConnection, isSheetsConfigured } from "../sheets/client";
import { getCacheAge, getSyncStatus } from "../db/employees";
import db from "../db/employees";

async function healthCheck() {
  console.log("🏥 Unity Systems WhatsApp Bot - Health Check");
  console.log("=".repeat(50));

  let allHealthy = true;

  // 1. Database Check
  console.log("\n📊 Database:");
  try {
    db.prepare("SELECT 1").get();
    console.log("  ✅ SQLite database: Connected");
  } catch (error) {
    console.log("  ❌ SQLite database: Failed");
    console.error("     Error:", error);
    allHealthy = false;
  }

  // 2. Google Sheets Check
  console.log("\n📋 Google Sheets:");
  if (isSheetsConfigured()) {
    console.log("  ✅ Configuration: Present");
    const connected = await testSheetsConnection();
    if (connected) {
      console.log("  ✅ Connection: Successful");
    } else {
      console.log("  ❌ Connection: Failed");
      allHealthy = false;
    }
  } else {
    console.log("  ⚠️  Configuration: Not configured (using local cache only)");
  }

  // 3. Cache Status
  console.log("\n💾 Cache Status:");
  const tables = ["employees", "audit_log", "knowledge_cache"];
  for (const table of tables) {
    const age = getCacheAge(table);
    const status = getSyncStatus(table);

    if (age === Infinity) {
      console.log(`  ⚠️  ${table}: Never synced`);
    } else if (age > 600) {
      // > 10 minutes
      console.log(`  ⚠️  ${table}: Stale (${Math.floor(age / 60)} minutes old)`);
    } else {
      console.log(`  ✅ ${table}: Fresh (${age} seconds old)`);
    }

    if (status?.sync_status === "failed") {
      console.log(`     Last error: ${status.error_message}`);
      allHealthy = false;
    }
  }

  // 4. Environment Variables
  console.log("\n🔧 Configuration:");
  console.log(`  Admin Phone: ${process.env.ADMIN_PHONE || "❌ Not set"}`);
  console.log(`  Port: ${process.env.PORT || "3000 (default)"}`);
  console.log(`  Node Env: ${process.env.NODE_ENV || "development (default)"}`);
  console.log(`  DB Path: ${process.env.DB_PATH || "./data/unity.db (default)"}`);

  // 5. Summary
  console.log("\n" + "=".repeat(50));
  if (allHealthy) {
    console.log("✅ Overall Status: HEALTHY");
    process.exit(0);
  } else {
    console.log("❌ Overall Status: UNHEALTHY");
    process.exit(1);
  }
}

healthCheck().catch((error) => {
  console.error("❌ Health check failed:", error);
  process.exit(1);
});

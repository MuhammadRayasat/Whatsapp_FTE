import "dotenv/config";
import { syncSheetsToLocal, forceSyncNow } from "../sheets/sync";
import { isSheetsConfigured } from "../sheets/client";

async function syncSheets() {
  const args = process.argv.slice(2);
  const direction = args.find(arg => arg.startsWith("--direction="))?.split("=")[1] || "pull";
  const force = args.includes("--force");

  console.log("🔄 Google Sheets Sync Tool");
  console.log("=".repeat(50));

  if (!isSheetsConfigured()) {
    console.error("❌ Google Sheets not configured");
    console.log("\nPlease set the following environment variables:");
    console.log("  - GOOGLE_SHEET_ID");
    console.log("  - GOOGLE_SERVICE_ACCOUNT_EMAIL");
    console.log("  - GOOGLE_PRIVATE_KEY");
    process.exit(1);
  }

  if (direction === "pull") {
    console.log("📥 Syncing from Google Sheets to local cache...");
    console.log(`   Force: ${force ? "Yes" : "No"}`);

    const result = await syncSheetsToLocal();

    console.log("\n📊 Sync Results:");
    console.log(`  Employees: ${result.results.employees ? "✅ Success" : "❌ Failed"}`);
    console.log(`  Audit Logs: ${result.results.auditLogs ? "✅ Success" : "❌ Failed"}`);
    console.log(`  Knowledge Base: ${result.results.knowledge ? "✅ Success" : "❌ Failed"}`);

    if (result.success) {
      console.log("\n✅ Sync completed successfully");
      process.exit(0);
    } else {
      console.log("\n❌ Sync failed");
      process.exit(1);
    }
  } else if (direction === "push") {
    console.log("❌ Push sync (local → Sheets) not implemented yet");
    console.log("   All writes go directly to Google Sheets via admin commands");
    process.exit(1);
  } else {
    console.log("❌ Invalid direction. Use --direction=pull or --direction=push");
    process.exit(1);
  }
}

syncSheets().catch((error) => {
  console.error("❌ Sync failed:", error);
  process.exit(1);
});

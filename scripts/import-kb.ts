import "dotenv/config";
import { updateKBEntry } from "../sheets/knowledge";
import { isSheetsConfigured } from "../sheets/client";
import fs from "fs";
import path from "path";

interface KBImportData {
  category: string;
  topic: string;
  content: string;
  tags?: string;
}

async function importKB() {
  console.log("📚 Import Knowledge Base Tool");
  console.log("=".repeat(50));

  const args = process.argv.slice(2);
  const filePath = args.find(arg => arg.startsWith("--file="))?.split("=")[1];

  if (!filePath) {
    console.log("Usage: node dist/scripts/import-kb.js --file=knowledge.json");
    console.log("\nExample knowledge.json:");
    console.log(JSON.stringify([
      {
        category: "HR",
        topic: "Leave Policy",
        content: "Employees get 18 days annual leave per year...",
        tags: "leave, annual, vacation"
      }
    ], null, 2));
    process.exit(1);
  }

  const fullPath = path.resolve(filePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ File not found: ${fullPath}`);
    process.exit(1);
  }

  const entries: KBImportData[] = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
  console.log(`📄 Found ${entries.length} KB entries in file`);

  if (!isSheetsConfigured()) {
    console.error("❌ Google Sheets not configured");
    console.log("Cannot import KB entries without Google Sheets");
    process.exit(1);
  }

  console.log("\n📥 Importing to Google Sheets...");
  let successCount = 0;

  for (const entry of entries) {
    const success = await updateKBEntry(
      entry.category,
      entry.topic,
      entry.content,
      entry.tags
    );

    if (success) {
      console.log(`  ✅ ${entry.category} > ${entry.topic}`);
      successCount++;
    } else {
      console.log(`  ❌ ${entry.category} > ${entry.topic}`);
    }
  }

  console.log(`\n✅ Imported ${successCount}/${entries.length} KB entries`);
}

importKB().catch((error) => {
  console.error("❌ Import failed:", error);
  process.exit(1);
});

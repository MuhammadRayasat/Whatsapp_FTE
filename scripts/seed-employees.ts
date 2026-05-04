import "dotenv/config";
import { addEmployee } from "../sheets/employees";
import { syncEmployeesToCache } from "../db/employees";
import { isSheetsConfigured } from "../sheets/client";
import fs from "fs";
import path from "path";

interface EmployeeData {
  phone: string;
  name: string;
  department: string;
}

async function seedEmployees() {
  console.log("🌱 Seed Employees Tool");
  console.log("=".repeat(50));

  const args = process.argv.slice(2);
  const filePath = args.find(arg => arg.startsWith("--file="))?.split("=")[1];

  if (!filePath) {
    console.log("Usage: node dist/scripts/seed-employees.js --file=employees.json");
    console.log("\nExample employees.json:");
    console.log(JSON.stringify([
      { phone: "+923001234567", name: "Ali Ahmed", department: "HR" },
      { phone: "+923009876543", name: "Sara Khan", department: "IT" }
    ], null, 2));
    process.exit(1);
  }

  const fullPath = path.resolve(filePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ File not found: ${fullPath}`);
    process.exit(1);
  }

  const employees: EmployeeData[] = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
  console.log(`📄 Found ${employees.length} employees in file`);

  const adminPhone = process.env.ADMIN_PHONE || "+923001234567";

  if (isSheetsConfigured()) {
    console.log("\n📥 Adding employees to Google Sheets...");
    let successCount = 0;

    for (const emp of employees) {
      const success = await addEmployee(emp.phone, emp.name, emp.department, adminPhone);
      if (success) {
        console.log(`  ✅ ${emp.name} (${emp.phone})`);
        successCount++;
      } else {
        console.log(`  ❌ ${emp.name} (${emp.phone})`);
      }
    }

    console.log(`\n✅ Added ${successCount}/${employees.length} employees to Google Sheets`);
  } else {
    console.log("\n⚠️  Google Sheets not configured");
    console.log("Adding employees to local cache only...");

    const cacheEmployees = employees.map(emp => ({
      phone: emp.phone,
      name: emp.name,
      department: emp.department,
      role: "readonly" as const,
      is_active: true,
      created_at: new Date().toISOString(),
      added_by: adminPhone,
    }));

    syncEmployeesToCache(cacheEmployees);
    console.log(`✅ Added ${employees.length} employees to local cache`);
  }

  console.log("\n✅ Seed completed");
}

seedEmployees().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});

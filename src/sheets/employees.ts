import { readSheet, appendToSheet, updateSheet, isSheetsConfigured } from "./client";
import { syncEmployeesToCache, type Employee } from "../db/employees";

const EMPLOYEES_TAB = "Employees";

/**
 * Get employee by phone from Google Sheets
 */
export async function getEmployeeByPhone(phone: string): Promise<Employee | null> {
  if (!isSheetsConfigured()) {
    return null;
  }

  const rows = await readSheet(EMPLOYEES_TAB);
  if (!rows || rows.length < 2) {
    return null; // No data or only headers
  }

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row[0] === phone) {
      return {
        id: i,
        phone: row[0],
        name: row[1],
        department: row[2],
        role: row[3] as "admin" | "readonly",
        is_active: row[4] === "TRUE" || row[4] === "1" || row[4] === true,
        created_at: row[5],
        added_by: row[6],
        synced_at: new Date().toISOString(),
      };
    }
  }

  return null;
}

/**
 * Check if employee is allowed (active in Sheets)
 */
export async function isEmployeeAllowed(phone: string): Promise<boolean> {
  const employee = await getEmployeeByPhone(phone);
  return employee?.is_active ?? false;
}

/**
 * Get employee role from Sheets
 */
export async function getEmployeeRole(phone: string): Promise<"admin" | "readonly" | null> {
  const employee = await getEmployeeByPhone(phone);
  return employee?.role ?? null;
}

/**
 * Add employee to Google Sheets
 */
export async function addEmployee(
  phone: string,
  name: string,
  department: string,
  addedBy: string
): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const timestamp = new Date().toISOString();
  const values = [[phone, name, department, "readonly", "TRUE", timestamp, addedBy]];

  return await appendToSheet(EMPLOYEES_TAB, values);
}

/**
 * Remove employee (set is_active to FALSE)
 */
export async function removeEmployee(phone: string): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const rows = await readSheet(EMPLOYEES_TAB);
  if (!rows || rows.length < 2) {
    return false;
  }

  // Find employee row
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === phone) {
      // Update is_active column (column E, index 4)
      const range = `E${i + 1}`;
      return await updateSheet(EMPLOYEES_TAB, range, [["FALSE"]]);
    }
  }

  return false;
}

/**
 * List all employees from Google Sheets
 */
export async function listEmployees(): Promise<Employee[]> {
  if (!isSheetsConfigured()) {
    return [];
  }

  const rows = await readSheet(EMPLOYEES_TAB);
  if (!rows || rows.length < 2) {
    return [];
  }

  const employees: Employee[] = [];

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 7) {
      employees.push({
        id: i,
        phone: row[0],
        name: row[1],
        department: row[2],
        role: row[3] as "admin" | "readonly",
        is_active: row[4] === "TRUE" || row[4] === "1" || row[4] === true,
        created_at: row[5],
        added_by: row[6],
        synced_at: new Date().toISOString(),
      });
    }
  }

  return employees;
}

/**
 * Sync employees from Google Sheets to local cache
 */
export async function syncEmployeesFromSheets(): Promise<boolean> {
  try {
    const employees = await listEmployees();
    if (employees.length === 0) {
      console.warn("⚠️ No employees found in Google Sheets");
      return false;
    }

    syncEmployeesToCache(employees);
    console.log(`✅ Synced ${employees.length} employees from Google Sheets to cache`);
    return true;
  } catch (error) {
    console.error("❌ Failed to sync employees from Sheets:", error);
    return false;
  }
}

/**
 * Get employee count by department
 */
export async function getEmployeeCountByDepartment(): Promise<Record<string, number>> {
  const employees = await listEmployees();
  const counts: Record<string, number> = {};

  for (const emp of employees) {
    if (emp.is_active) {
      counts[emp.department] = (counts[emp.department] || 0) + 1;
    }
  }

  return counts;
}

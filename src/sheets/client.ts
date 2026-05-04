import { google, Auth } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

/**
 * Get authenticated Google Sheets client
 */
export function getSheetsClient() {
  // Check if Google Sheets is configured
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    console.warn("⚠️ Google Sheets not configured. Using local cache only.");
    return null;
  }

  try {
    const auth = new Auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      scopes: SCOPES,
    });

    return google.sheets({ version: "v4", auth });
  } catch (error) {
    console.error("❌ Failed to initialize Google Sheets client:", error);
    return null;
  }
}

export const SHEET_ID = process.env.GOOGLE_SHEET_ID;

/**
 * Check if Google Sheets is configured
 */
export function isSheetsConfigured(): boolean {
  return !!(
    process.env.GOOGLE_SHEET_ID &&
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY
  );
}

/**
 * Test Google Sheets connection
 */
export async function testSheetsConnection(): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const sheets = getSheetsClient();
  if (!sheets) {
    return false;
  }

  try {
    // Try to read sheet metadata
    await sheets.spreadsheets.get({
      spreadsheetId: SHEET_ID!,
    });
    return true;
  } catch (error) {
    console.error("❌ Google Sheets connection test failed:", error);
    return false;
  }
}

/**
 * Read data from a specific sheet tab
 */
export async function readSheet(tabName: string, range?: string): Promise<any[][] | null> {
  if (!isSheetsConfigured()) {
    return null;
  }

  const sheets = getSheetsClient();
  if (!sheets) {
    return null;
  }

  try {
    const fullRange = range ? `${tabName}!${range}` : tabName;
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID!,
      range: fullRange,
    });

    return response.data.values || [];
  } catch (error) {
    console.error(`❌ Failed to read from sheet tab "${tabName}":`, error);
    return null;
  }
}

/**
 * Write data to a specific sheet tab (append)
 */
export async function appendToSheet(tabName: string, values: any[][]): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const sheets = getSheetsClient();
  if (!sheets) {
    return false;
  }

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID!,
      range: tabName,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values,
      },
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to append to sheet tab "${tabName}":`, error);
    return false;
  }
}

/**
 * Update data in a specific sheet tab
 */
export async function updateSheet(tabName: string, range: string, values: any[][]): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const sheets = getSheetsClient();
  if (!sheets) {
    return false;
  }

  try {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID!,
      range: `${tabName}!${range}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values,
      },
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to update sheet tab "${tabName}":`, error);
    return false;
  }
}

/**
 * Clear data from a specific sheet tab
 */
export async function clearSheet(tabName: string, range?: string): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const sheets = getSheetsClient();
  if (!sheets) {
    return false;
  }

  try {
    const fullRange = range ? `${tabName}!${range}` : tabName;
    await sheets.spreadsheets.values.clear({
      spreadsheetId: SHEET_ID!,
      range: fullRange,
    });
    return true;
  } catch (error) {
    console.error(`❌ Failed to clear sheet tab "${tabName}":`, error);
    return false;
  }
}

import { readSheet, appendToSheet, updateSheet, isSheetsConfigured } from "./client";
import db from "../db/employees";

const KNOWLEDGE_TAB = "KnowledgeBase";

export interface KBEntry {
  id: number;
  category: string;
  topic: string;
  content: string;
  tags: string;
  last_updated: string;
}

/**
 * Search knowledge base in Google Sheets
 */
export async function searchKnowledgeBase(query: string): Promise<string> {
  if (!isSheetsConfigured()) {
    return "";
  }

  const rows = await readSheet(KNOWLEDGE_TAB);
  if (!rows || rows.length < 2) {
    return "";
  }

  const keywords = query.toLowerCase().split(" ").filter(k => k.length > 2);
  const scored: { row: any[]; score: number }[] = [];

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 5) {
      const topic = (row[1] || "").toLowerCase();
      const content = (row[2] || "").toLowerCase();
      const tags = (row[3] || "").toLowerCase();

      let score = 0;
      for (const keyword of keywords) {
        if (topic.includes(keyword)) score += 3;
        if (tags.includes(keyword)) score += 2;
        if (content.includes(keyword)) score += 1;
      }

      if (score > 0) {
        scored.push({ row, score });
      }
    }
  }

  if (scored.length === 0) {
    return "";
  }

  // Sort by score and get top 3
  scored.sort((a, b) => b.score - a.score);
  const top3 = scored.slice(0, 3);

  // Concatenate content
  return top3
    .map(item => {
      const category = item.row[0];
      const topic = item.row[1];
      const content = item.row[2];
      return `## ${category} - ${topic}\n\n${content}`;
    })
    .join("\n\n---\n\n");
}

/**
 * Get KB entry by category and topic
 */
export async function getKBEntry(category: string, topic: string): Promise<KBEntry | null> {
  if (!isSheetsConfigured()) {
    return null;
  }

  const rows = await readSheet(KNOWLEDGE_TAB);
  if (!rows || rows.length < 2) {
    return null;
  }

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row[0] === category && row[1] === topic) {
      return {
        id: i,
        category: row[0],
        topic: row[1],
        content: row[2],
        tags: row[3],
        last_updated: row[4],
      };
    }
  }

  return null;
}

/**
 * Update KB entry in Google Sheets
 */
export async function updateKBEntry(
  category: string,
  topic: string,
  content: string,
  tags?: string
): Promise<boolean> {
  if (!isSheetsConfigured()) {
    return false;
  }

  const rows = await readSheet(KNOWLEDGE_TAB);
  if (!rows || rows.length < 2) {
    return false;
  }

  const timestamp = new Date().toISOString();
  const autoTags = tags || generateTags(topic);

  // Check if entry exists
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === category && rows[i][1] === topic) {
      // Update existing entry
      const range = `C${i + 1}:E${i + 1}`;
      return await updateSheet(KNOWLEDGE_TAB, range, [[content, autoTags, timestamp]]);
    }
  }

  // Add new entry
  const values = [[category, topic, content, autoTags, timestamp]];
  return await appendToSheet(KNOWLEDGE_TAB, values);
}

/**
 * List all KB entries from Google Sheets
 */
export async function listKBEntries(): Promise<KBEntry[]> {
  if (!isSheetsConfigured()) {
    return [];
  }

  const rows = await readSheet(KNOWLEDGE_TAB);
  if (!rows || rows.length < 2) {
    return [];
  }

  const entries: KBEntry[] = [];

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 5) {
      entries.push({
        id: i,
        category: row[0],
        topic: row[1],
        content: row[2],
        tags: row[3],
        last_updated: row[4],
      });
    }
  }

  return entries;
}

/**
 * Sync KB entries from Google Sheets to local cache
 */
export async function syncKBFromSheets(): Promise<boolean> {
  try {
    const entries = await listKBEntries();
    if (entries.length === 0) {
      console.warn("⚠️ No KB entries found in Google Sheets");
      return false;
    }

    // Clear and repopulate cache
    db.prepare("DELETE FROM knowledge_cache").run();

    const insert = db.prepare(`
      INSERT INTO knowledge_cache (category, topic, content, tags, last_updated, synced_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `);

    const transaction = db.transaction((kbEntries: typeof entries) => {
      for (const entry of kbEntries) {
        insert.run(entry.category, entry.topic, entry.content, entry.tags, entry.last_updated);
      }
    });

    transaction(entries);

    // Update sync metadata
    db.prepare(`
      UPDATE sync_metadata
      SET last_sync = datetime('now'), sync_status = 'success', error_message = NULL
      WHERE table_name = 'knowledge_cache'
    `).run();

    console.log(`✅ Synced ${entries.length} KB entries from Google Sheets to cache`);
    return true;
  } catch (error) {
    console.error("❌ Failed to sync KB from Sheets:", error);
    return false;
  }
}

/**
 * Generate tags from topic (simple keyword extraction)
 */
function generateTags(topic: string): string {
  const words = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(" ")
    .filter(w => w.length > 3);
  return words.join(", ");
}

/**
 * Get KB entries by category
 */
export async function getKBEntriesByCategory(category: string): Promise<KBEntry[]> {
  const entries = await listKBEntries();
  return entries.filter(e => e.category === category);
}

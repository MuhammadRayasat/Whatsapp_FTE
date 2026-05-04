import fs from "fs";
import path from "path";

interface KBDocument {
  id: string;
  path: string;
  tags: string[];
  source: string;
}

interface KBIndex {
  documents: KBDocument[];
}

/**
 * Search local knowledge base (markdown files)
 * This is a fallback when Google Sheets is unavailable
 */
export function searchKnowledgeBase(query: string): string {
  const indexPath = path.join(process.cwd(), "knowledge-base", "index.json");

  if (!fs.existsSync(indexPath)) {
    return "No relevant company information found.";
  }

  const index: KBIndex = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
  const keywords = query.toLowerCase().split(" ").filter(k => k.length > 2);

  const scored: { doc: KBDocument; score: number }[] = [];

  for (const doc of index.documents) {
    let score = 0;
    for (const keyword of keywords) {
      for (const tag of doc.tags) {
        if (tag.toLowerCase().includes(keyword) || keyword.includes(tag.toLowerCase())) {
          score++;
        }
      }
    }

    if (score > 0) {
      scored.push({ doc, score });
    }
  }

  if (scored.length === 0) {
    return "No relevant company information found.";
  }

  // Sort by score and get top 3
  scored.sort((a, b) => b.score - a.score);
  const top3 = scored.slice(0, 3);

  // Read and concatenate content
  const contents: string[] = [];
  for (const item of top3) {
    const filePath = path.join(process.cwd(), "knowledge-base", item.doc.path);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      contents.push(content);
    }
  }

  return contents.join("\n\n---\n\n");
}

/**
 * Get all KB documents from local files
 */
export function listKBDocuments(): KBDocument[] {
  const indexPath = path.join(process.cwd(), "knowledge-base", "index.json");

  if (!fs.existsSync(indexPath)) {
    return [];
  }

  const index: KBIndex = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
  return index.documents;
}

/**
 * Read specific KB document
 */
export function readKBDocument(docId: string): string | null {
  const docs = listKBDocuments();
  const doc = docs.find(d => d.id === docId);

  if (!doc) {
    return null;
  }

  const filePath = path.join(process.cwd(), "knowledge-base", doc.path);
  if (!fs.existsSync(filePath)) {
    return null;
  }

  return fs.readFileSync(filePath, "utf-8");
}

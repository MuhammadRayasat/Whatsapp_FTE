# Long-Term Memory: Unity Systems Bot

Date: 2026-05-03

## Admin Access
- Primary Admin: +923297742837 (Rayasat)
- Full access to all commands and data
- Can write to Google Sheets via !write commands
- No rate limits

## Employee Access
- Verified employees can query knowledge base
- Read-only access to company information
- Can generate reports via !report commands
- Rate limited to 30 queries per hour

## Data Sources
1. **Google Sheets** (Primary)
   - Tabs: Employees, KnowledgeBase, AuditLog, Restrictions
   - API: src/sheets/client.ts
   - Operations: src/sheets/employees.ts, knowledge.ts, audit.ts

2. **Local Knowledge Base** (Fallback)
   - Location: knowledge-base/hr/, it/, finance/, general/
   - Search: src/kb/loader.ts
   - Index: knowledge-base/index.json

## Skills Architecture
**Flow:** access-control → routing (admin-commands / sheets-writer / sheets-reader / knowledge-query) → audit-logger

**Location:** d:\My-Project\unity-whatsapp-bot\workspace\skills\

## Security
- Access control runs before every message
- All interactions logged to AuditLog (Google Sheets)
- Restricted topics enforced for non-admin
- Phone numbers normalized to E.164 format

## LLM Integration
- Model: Gemini 3.1 Flash Lite (OpenClaw's config)
- No separate API key needed
- Temperature: 0.2, Max tokens: 500

## Operational
- Language: Match employee (English/Urdu)
- Tone: Professional, approachable
- Scope: Company only
- WhatsApp: +923484376293 (Account-1)
- Framework: OpenClaw v2026.4.2

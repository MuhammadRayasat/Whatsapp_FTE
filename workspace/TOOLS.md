# TOOLS.md - Unity Systems Bot Technical Configuration

## WhatsApp Channel
- Number: +923484376293 (Account-1)
- Status: Linked and active
- Policy: DM only (no groups)
- Framework: OpenClaw v2026.4.2 (Baileys protocol)

## Google Sheets Integration
- Sheet ID: (Configure in .env as GOOGLE_SHEET_ID)
- Service Account: (Configure GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY)
- API Client: src/sheets/client.ts
- Tabs: Employees, KnowledgeBase, AuditLog, Restrictions

## Source Code Architecture
```
src/
├── index.ts              # Entry point (OpenClaw gateway + health server)
├── sheets/
│   ├── client.ts        # Google Sheets API wrapper
│   ├── employees.ts     # Employee whitelist operations
│   ├── knowledge.ts     # KB search via Sheets
│   └── audit.ts         # Audit logging
├── kb/
│   └── loader.ts        # Local markdown KB search (fallback)
└── utils/
    └── phone.ts         # E.164 phone normalization
```

## Skills (Execution Order)
1. access-control.md - Verify employee from Sheets
2. admin-commands.md - Admin commands (starts with !)
3. sheets-writer.md - Admin write operations
4. sheets-reader.md - Employee read/reports
5. knowledge-query.md - Regular questions (KB + Gemini)
6. audit-logger.md - Log to AuditLog

## Admin Commands
- `!add <phone> "<name>" <dept>` - Add employee
- `!remove <phone>` - Deactivate employee
- `!list` - Show all employees
- `!restrict <topic>` - Block topic
- `!logs <n>` - Show last N audit entries
- `!write kb <category> <topic>` - Update KB
- `!help` - Command list

## Employee Commands
- `!report employees` - Employee list report
- `!data <query>` - Query Sheets data
- `!my info` - Own employee record
- Regular questions - KB + AI responses

## LLM Configuration
- Model: Gemini 3.1 Flash Lite (OpenClaw's existing config)
- No separate API key needed
- Temperature: 0.2 (factual)
- Max tokens: 500

## Environment Variables
```
GOOGLE_SHEET_ID=...
GOOGLE_SERVICE_ACCOUNT_EMAIL=...
GOOGLE_PRIVATE_KEY=...
ADMIN_PHONE=+923297742837
PORT=3000
MAX_QUERIES_PER_HOUR=30
BOT_NAME=Unity Assistant
COMPANY_NAME=Unity Systems Company
```

## Health Check
- URL: http://localhost:3000/health
- Response: {"status":"ok","timestamp":"..."}

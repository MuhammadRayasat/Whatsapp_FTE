![Unity Systems WhatsApp Bot](./Banner.jpeg)

# Unity Systems WhatsApp AI Chatbot

A WhatsApp-based AI assistant for Unity Systems company employees, powered by OpenClaw and Google Gemini.

## Features

- ✅ **WhatsApp Integration** — Employees interact via WhatsApp
- ✅ **Google Sheets Backend** — Centralized data storage
- ✅ **AI-Powered Responses** — Uses OpenClaw's Gemini LLM
- ✅ **Role-Based Access** — Admin and read-only employee roles
- ✅ **Audit Logging** — All queries logged to Google Sheets
- ✅ **Local Cache** — SQLite cache for fast reads
- ✅ **Auto-Sync** — Syncs Google Sheets every 5 minutes

## Tech Stack

- **OpenClaw** — WhatsApp AI agent framework
- **Google Gemini** — LLM (via OpenClaw)
- **Google Sheets API** — Data storage
- **SQLite** — Local cache
- **TypeScript** — Type-safe code
- **Node.js** — Runtime

## Project Structure

```
unity-whatsapp-bot/
├── workspace/          # OpenClaw agent configuration
├── skills/             # OpenClaw skills (6 files)
├── src/
│   ├── sheets/         # Google Sheets integration
│   ├── db/             # SQLite cache layer
│   ├── kb/             # Knowledge base loader
│   └── utils/          # Utility functions
├── knowledge-base/     # Fallback markdown docs
└── scripts/            # Helper scripts
```

## Setup

### Prerequisites
- Node.js 22+
- pnpm
- OpenClaw (already installed globally)
- WhatsApp account

### Installation

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

3. **Build project:**
   ```bash
   pnpm build
   ```

4. **Run health check:**
   ```bash
   pnpm health
   ```

5. **Start the bot:**
   ```bash
   pnpm start
   ```

## Configuration

### Required Environment Variables

```env
ADMIN_PHONE=+923001234567
PORT=3000
NODE_ENV=development
DB_PATH=./data/unity.db
```

### Optional (Google Sheets Integration)

```env
GOOGLE_SHEET_ID=your_sheet_id
GOOGLE_SERVICE_ACCOUNT_EMAIL=service@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## Admin Commands

Admin can manage the system via WhatsApp:

```
!add <phone> "<name>" <dept>  - Add employee
!remove <phone>                - Deactivate employee
!list                          - Show all employees
!logs <n>                      - Show last N audit entries
!write kb <cat> <topic> <text> - Update knowledge base
!restrict <topic>              - Block topic for employees
!unrestrict <topic>            - Unblock topic
!sync                          - Force sync from Sheets
!help                          - Show all commands
```

## Employee Commands

Employees can query and generate reports:

```
!report employees              - Employee count by department
!data <query>                  - Search knowledge base
!my info                       - Show own employee record
"What is the leave policy?"    - Ask any company question
```

## Scripts

```bash
# Health check
pnpm health

# Sync from Google Sheets
node dist/scripts/sync-sheets.js --direction=pull

# Seed employees from JSON
node dist/scripts/seed-employees.js --file=employees.json

# Import knowledge base
node dist/scripts/import-kb.js --file=knowledge.json
```

## Google Sheets Setup

### 1. Create Google Cloud Project
- Go to https://console.cloud.google.com/
- Create new project
- Enable Google Sheets API + Drive API

### 2. Create Service Account
- Go to IAM & Admin → Service Accounts
- Create service account
- Download JSON key file

### 3. Prepare Google Sheet
Create 4 tabs with these headers:

**Employees:**
```
phone | name | department | role | is_active | created_at | added_by
```

**AuditLog:**
```
timestamp | phone | message | response | access_result
```

**KnowledgeBase:**
```
category | topic | content | tags | last_updated
```

**Restrictions:**
```
topic | reason | added_by | created_at
```

### 4. Share Sheet
- Share Google Sheet with service account email
- Grant "Editor" permission

## Architecture

```
Google Sheets (Source of Truth)
      ↕ (Sync every 5 min)
SQLite Cache (Fast reads)
      ↕
OpenClaw Skills
      ↕
WhatsApp (Employees)
```

## Data Flow

1. **Admin writes** → Google Sheets → Auto-sync to cache
2. **Employee reads** → Local cache (fast) → Fallback to Sheets if stale
3. **All queries** → Logged to Google Sheets AuditLog

## Troubleshooting

### Bot not responding
- Check OpenClaw gateway is running
- Verify WhatsApp connection: `openclaw channels status`

### Google Sheets errors
- Verify service account has Editor permission
- Check GOOGLE_SHEET_ID is correct
- Test connection: `pnpm health`

### Database errors
- Check data/ folder exists
- Verify DB_PATH in .env
- Rebuild database: Delete data/unity.db and restart

## Deployment (Railway)

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Create project:**
   ```bash
   railway init
   ```

3. **Set environment variables:**
   ```bash
   railway variables set ADMIN_PHONE=+92...
   railway variables set GOOGLE_SHEET_ID=...
   railway variables set GOOGLE_SERVICE_ACCOUNT_EMAIL=...
   railway variables set GOOGLE_PRIVATE_KEY="..."
   ```

4. **Add volume for SQLite:**
   - Go to Railway dashboard
   - Add volume mounted at `/app/data`

5. **Deploy:**
   ```bash
   railway up
   ```

## License

MIT

## Support

For issues, contact Unity Systems IT Department.

---

Built By Muhammad Rayasat with colaboration of Claude AI for Full Autonomous
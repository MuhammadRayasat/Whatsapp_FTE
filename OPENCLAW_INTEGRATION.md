# OpenClaw Integration Guide — Unity Systems WhatsApp Bot

**Complete Step-by-Step Instructions for OpenClaw Integration**

---

## 📋 Table of Contents

1. [Prerequisites Check](#prerequisites-check)
2. [Project Setup](#project-setup)
3. [OpenClaw Configuration](#openclaw-configuration)
4. [Database Initialization](#database-initialization)
5. [Testing the Bot](#testing-the-bot)
6. [Admin Setup](#admin-setup)
7. [Troubleshooting](#troubleshooting)

---

## 1. Prerequisites Check

### ✅ What You Already Have
- ✅ Node.js v25.2.1
- ✅ pnpm v10.33.0
- ✅ OpenClaw v2026.4.2 (globally installed)
- ✅ WhatsApp Account-1 (linked to OpenClaw)
- ✅ OpenClaw LLM configured (Gemini 3.1 Flash Lite)

### ✅ What We Just Built
- ✅ Complete project at `D:\My-Project\unity-whatsapp-bot\`
- ✅ All 51 files created
- ✅ Dependencies installed
- ✅ TypeScript compiled

---

## 2. Project Setup

### Step 2.1: Navigate to Project
```bash
cd D:\My-Project\unity-whatsapp-bot
```

### Step 2.2: Configure Environment Variables
```bash
# Open .env file
notepad .env
```

**Edit these values:**
```env
# REQUIRED: Set your WhatsApp number (admin)
ADMIN_PHONE=+923001234567

# OPTIONAL: Google Sheets (leave commented for now)
# GOOGLE_SHEET_ID=your_sheet_id
# GOOGLE_SERVICE_ACCOUNT_EMAIL=service@project.iam.gserviceaccount.com
# GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# These are fine as-is
PORT=3000
NODE_ENV=development
DB_PATH=./data/unity.db
MAX_QUERIES_PER_HOUR=30
BOT_NAME=Unity Assistant
COMPANY_NAME=Unity Systems Company
SYNC_INTERVAL_MINUTES=5
CACHE_MAX_AGE_MINUTES=10
```

**Save and close the file.**

---

## 3. OpenClaw Configuration

### Step 3.1: Verify OpenClaw Config
OpenClaw will automatically use the `openclaw.json` in the project folder.

**Check the config:**
```bash
cat openclaw.json
```

**Key settings:**
- ✅ Gateway port: 18789
- ✅ WhatsApp channel: enabled
- ✅ Agent workspace: `./workspace`
- ✅ Skills folder: `./skills`
- ✅ Heartbeat: enabled (300 seconds)

### Step 3.2: How OpenClaw Finds Your Project

When you run `openclaw gateway` from the project folder, OpenClaw will:

1. **Load `openclaw.json`** from current directory
2. **Load workspace files** from `./workspace/`
   - AGENT.md (agent persona)
   - GUARDRAILS.md (security rules)
   - HEARTBEAT.md (health checks)
   - RESTRICTIONS.md (blocked topics)
3. **Load skills** from `./skills/`
   - access-control.md
   - admin-commands.md
   - knowledge-query.md
   - sheets-reader.md
   - sheets-writer.md
   - audit-logger.md
4. **Use existing WhatsApp connection** (already linked)
5. **Use existing LLM** (Gemini 3.1 Flash Lite)

**No additional OpenClaw configuration needed!** ✅

---

## 4. Database Initialization

### Step 4.1: Create Data Folder
```bash
mkdir data
```

### Step 4.2: Initialize Database
The database will be created automatically on first run, but let's verify the schema:

```bash
# Check schema file exists
cat src/db/schema.sql
```

### Step 4.3: Add Test Admin Employee
Create a test employee file:

```bash
# Create employees.json
notepad employees.json
```

**Add this content (replace with YOUR phone number):**
```json
[
  {
    "phone": "+923001234567",
    "name": "Admin User",
    "department": "IT"
  },
  {
    "phone": "+923009999999",
    "name": "Test Employee",
    "department": "HR"
  }
]
```

**Save and close.**

**Seed the database:**
```bash
node dist/scripts/seed-employees.js --file=employees.json
```

**Expected output:**
```
🌱 Seed Employees Tool
==================================================
📄 Found 2 employees in file

⚠️  Google Sheets not configured
Adding employees to local cache only...
✅ Added 2 employees to local cache

✅ Seed completed
```

---

## 5. Testing the Bot

### Step 5.1: Run Health Check
```bash
node dist/scripts/health-check.js
```

**Expected output:**
```
🏥 Unity Systems WhatsApp Bot - Health Check
==================================================

📊 Database:
  ✅ SQLite database: Connected

📋 Google Sheets:
  ⚠️  Configuration: Not configured (using local cache only)

💾 Cache Status:
  ✅ employees: Fresh (0 seconds old)
  ⚠️  audit_log: Never synced
  ⚠️  knowledge_cache: Never synced

🔧 Configuration:
  Admin Phone: +923001234567
  Port: 3000 (default)
  Node Env: development (default)
  DB Path: ./data/unity.db (default)

==================================================
✅ Overall Status: HEALTHY
```

### Step 5.2: Start the Bot

**Open a terminal and run:**
```bash
pnpm start
```

**Expected output:**
```
🚀 Unity Systems WhatsApp Bot starting...
📅 Date: 2026-05-03T10:48:20.750Z
✅ SQLite database connected
⚠️ Google Sheets not configured, using local cache only
💡 To enable Google Sheets:
   1. Set GOOGLE_SHEET_ID in .env
   2. Set GOOGLE_SERVICE_ACCOUNT_EMAIL in .env
   3. Set GOOGLE_PRIVATE_KEY in .env
🦞 Starting OpenClaw gateway...
✅ Health check server running on port 3000

🦞 OpenClaw 2026.4.2 (d74a122)
Gateway listening on ws://127.0.0.1:18789
WhatsApp: connected
Agent: unity-bot loaded
Skills: 6 loaded
  - access-control
  - admin-commands
  - knowledge-query
  - sheets-reader
  - sheets-writer
  - audit-logger

✅ Unity Systems WhatsApp Bot started successfully
📱 WhatsApp bot is now active
🔧 Admin phone: +923001234567
```

**✅ Bot is now running!**

---

## 6. Admin Setup

### Step 6.1: Test Admin Commands

**From your WhatsApp (the admin phone number), send:**

```
!help
```

**Expected response:**
```
🔧 Admin Commands

Employee Management:
!add <phone> "<name>" <dept>  - Add employee
!remove <phone>                - Deactivate employee
!list                          - Show all employees

Knowledge Base:
!write kb <cat> <topic> <text> - Update KB entry
!kb list                       - List all KB entries

Restrictions:
!restrict <topic>              - Block topic
!unrestrict <topic>            - Unblock topic

Monitoring:
!logs <n>                      - Show last N logs
!sync                          - Force sync from Sheets

Help:
!help                          - Show this message
```

### Step 6.2: List Employees

```
!list
```

**Expected response:**
```
📋 Unity Systems Employees

Name          | Phone          | Dept | Role     | Status
Admin User    | +92300...      | IT   | readonly | Active
Test Employee | +92300...      | HR   | readonly | Active

Total: 2 employees
```

### Step 6.3: Add New Employee

```
!add +923001111111 "Ali Ahmed" HR
```

**Expected response:**
```
✅ Employee added: Ali Ahmed (+923001111111)
```

### Step 6.4: Test Knowledge Query

```
What is the leave policy?
```

**Expected response:**
```
📋 Unity Systems Leave Policy:

✅ Annual Leave: 18 days per year
✅ Eid Leave: 3 days (Eid ul-Fitr), 2 days (Eid ul-Adha)
✅ Sick Leave: 10 days per year

To apply, log into HR portal at hr.unitysystems.internal
```

---

## 7. How OpenClaw Integrates Everything

### 7.1 Message Flow

```
1. Employee sends WhatsApp message
        ↓
2. OpenClaw Gateway receives it
        ↓
3. OpenClaw loads skills from ./skills/
        ↓
4. Skill: access-control.md runs first
   - Checks if phone is in database
   - If not allowed → Block
   - If allowed → Continue
        ↓
5. Skill: admin-commands.md (if message starts with !)
   OR
   Skill: knowledge-query.md (for regular questions)
        ↓
6. knowledge-query.md:
   - Searches local knowledge base
   - Calls OpenClaw's LLM (Gemini)
   - Returns AI response
        ↓
7. Skill: audit-logger.md
   - Logs query to database
        ↓
8. OpenClaw sends response via WhatsApp
```

### 7.2 OpenClaw Skill Execution

**OpenClaw automatically:**
- ✅ Reads all `.md` files in `./skills/`
- ✅ Executes skills in order based on triggers
- ✅ Passes context between skills via variables (`$USER_ROLE`, `$USER_PHONE`)
- ✅ Calls your TypeScript functions from skills
- ✅ Uses its built-in LLM (Gemini) for AI responses

**You don't need to:**
- ❌ Manually register skills
- ❌ Configure LLM separately
- ❌ Handle WhatsApp connection
- ❌ Manage skill execution order

**OpenClaw does it all automatically!** 🎉

### 7.3 How Skills Call TypeScript Code

**Example from `skills/access-control.md`:**

```markdown
## Steps

1. Extract sender's phone number
2. Query `isEmployeeAllowed(phone)` from DB
3. If NOT allowed → respond "Access denied"
```

**OpenClaw will:**
1. Parse the skill markdown
2. Find the function name `isEmployeeAllowed(phone)`
3. Look for it in your compiled JavaScript (`dist/db/employees.js`)
4. Execute the function
5. Use the result to decide next action

**This is OpenClaw's "skill-to-code" bridge!**

---

## 8. Troubleshooting

### Issue 1: Bot not responding

**Check OpenClaw gateway:**
```bash
openclaw status
```

**Expected:**
```
- WhatsApp Account-1: enabled, configured, linked
```

**If disconnected:**
```bash
openclaw channels login --channel whatsapp
# Scan QR code with your phone
```

---

### Issue 2: "Access denied" for admin

**Check database:**
```bash
sqlite3 data/unity.db "SELECT * FROM employees WHERE phone = '+923001234567';"
```

**If empty, re-seed:**
```bash
node dist/scripts/seed-employees.js --file=employees.json
```

---

### Issue 3: Skills not loading

**Check skills folder:**
```bash
ls -la skills/
```

**Should show 6 files:**
- access-control.md
- admin-commands.md
- knowledge-query.md
- sheets-reader.md
- sheets-writer.md
- audit-logger.md

**Restart OpenClaw:**
```bash
# Stop: Ctrl+C
# Start: pnpm start
```

---

### Issue 4: LLM not responding

**Check OpenClaw LLM config:**
```bash
openclaw config get agents.defaults.model
```

**Should show:**
```json
{
  "primary": "9router/gemini/gemini-3.1-flash-lite-preview"
}
```

**If not configured:**
```bash
openclaw configure
# Follow prompts to set up LLM
```

---

## 9. Advanced: Google Sheets Integration

### Step 9.1: Google Cloud Setup

1. **Create Google Cloud Project:**
   - Go to https://console.cloud.google.com/
   - Create project: "Unity-WhatsApp-Bot"
   - Enable Google Sheets API
   - Enable Google Drive API

2. **Create Service Account:**
   - IAM & Admin → Service Accounts
   - Create service account: "unity-bot-service"
   - Download JSON key file
   - Copy service account email

3. **Prepare Google Sheet:**
   - Create new Google Sheet
   - Create 4 tabs: Employees, AuditLog, KnowledgeBase, Restrictions
   - Add column headers (see Project_plan.md)
   - Share with service account email (Editor permission)
   - Copy Sheet ID from URL

### Step 9.2: Configure .env

```bash
notepad .env
```

**Uncomment and fill:**
```env
GOOGLE_SHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
GOOGLE_SERVICE_ACCOUNT_EMAIL=unity-bot-service@project-id.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

### Step 9.3: Test Connection

```bash
node dist/scripts/health-check.js
```

**Should show:**
```
📋 Google Sheets:
  ✅ Configuration: Present
  ✅ Connection: Successful
```

### Step 9.4: Initial Sync

```bash
node dist/scripts/sync-sheets.js --direction=pull
```

**Expected:**
```
🔄 Google Sheets Sync Tool
==================================================
📥 Syncing from Google Sheets to local cache...

📊 Sync Results:
  Employees: ✅ Success
  Audit Logs: ✅ Success
  Knowledge Base: ✅ Success

✅ Sync completed successfully
```

### Step 9.5: Restart Bot

```bash
# Stop: Ctrl+C
pnpm start
```

**Now bot will:**
- ✅ Write admin commands to Google Sheets
- ✅ Read data from Google Sheets
- ✅ Auto-sync every 5 minutes
- ✅ Log all queries to Google Sheets

---

## 10. Summary

### ✅ What OpenClaw Does Automatically

1. **Loads Configuration** — Reads `openclaw.json`
2. **Loads Workspace** — Reads `workspace/*.md`
3. **Loads Skills** — Reads `skills/*.md`
4. **Connects WhatsApp** — Uses existing connection
5. **Executes Skills** — Runs skills on every message
6. **Calls Your Code** — Bridges skills to TypeScript functions
7. **Uses LLM** — Calls Gemini for AI responses
8. **Sends Responses** — Delivers via WhatsApp

### ✅ What You Need to Do

1. **Set ADMIN_PHONE** in `.env`
2. **Seed test employees** (one-time)
3. **Run `pnpm start`**
4. **Test via WhatsApp**

### ✅ Optional (Later)

1. **Add Google Sheets** (for centralized data)
2. **Deploy to Railway** (for 24/7 uptime)

---

## 🎉 You're Ready!

**Start the bot:**
```bash
cd D:\My-Project\unity-whatsapp-bot
pnpm start
```

**Test from WhatsApp:**
```
!help
```

**That's it! OpenClaw handles everything else automatically.** 🚀

---

## 📞 Need Help?

- **OpenClaw Docs:** https://docs.openclaw.ai/
- **Project Plan:** `D:\My-Project\Project_plan.md`
- **README:** `D:\My-Project\unity-whatsapp-bot\README.md`

---

**Built with ❤️ using OpenClaw + Google Gemini + Google Sheets**

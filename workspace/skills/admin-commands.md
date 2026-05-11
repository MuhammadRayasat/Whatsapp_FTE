# Skill: Admin Commands

## Purpose
Handle administrative commands sent by the admin user via WhatsApp. Admin can manage employees, knowledge base, and system settings.

## Trigger
Only runs if:
1. `$USER_ROLE === 'admin'` (verified by access-control skill)
2. Message starts with `!` (exclamation mark)

If user is NOT admin but sends `!` command:
- Respond: "🔒 This action requires admin privileges. Please contact your system administrator."
- Log attempt to AuditLog
- STOP processing

## Commands

### !add <phone> "<name>" <department>
**Purpose:** Add new employee to whitelist

**Example:** `!add +923001234567 "Ali Ahmed" HR`

**Steps:**
1. Validate phone format (E.164)
2. Check if employee already exists
3. Add row to Google Sheets "Employees" tab:
   - phone: normalized phone number
   - name: employee name
   - department: department name
   - role: 'readonly' (default)
   - is_active: TRUE
   - created_at: current timestamp
   - added_by: admin's phone number
4. Sync to local cache
5. Respond: "✅ Employee added: Ali Ahmed (+923001234567)"

---

### !remove <phone>
**Purpose:** Deactivate employee (soft delete)

**Example:** `!remove +923001234567`

**Steps:**
1. Find employee in Google Sheets "Employees" tab
2. Update `is_active` column to FALSE
3. Sync to local cache
4. Respond: "✅ Employee deactivated: +923001234567"

---

### !list
**Purpose:** Show all employees

**Example:** `!list`

**Steps:**
1. Read all rows from Google Sheets "Employees" tab
2. Format as table:
   ```
   📋 Unity Systems Employees
   
   Name          | Phone          | Dept | Role     | Status
   Ali Ahmed     | +92300...      | HR   | readonly | Active
   Sara Khan     | +92301...      | IT   | readonly | Active
   Admin User    | +92302...      | -    | admin    | Active
   
   Total: 3 employees
   ```
3. Send response

---

### !restrict <topic>
**Purpose:** Block a topic for read-only users

**Example:** `!restrict salary`

**Steps:**
1. Add row to Google Sheets "Restrictions" tab:
   - topic: topic keyword
   - reason: "Admin restricted"
   - added_by: admin's phone
   - created_at: current timestamp
2. Sync to local cache
3. Respond: "✅ Topic restricted: salary"

---

### !unrestrict <topic>
**Purpose:** Remove topic restriction

**Example:** `!unrestrict salary`

**Steps:**
1. Find and delete row from Google Sheets "Restrictions" tab
2. Sync to local cache
3. Respond: "✅ Restriction removed: salary"

---

### !logs <n>
**Purpose:** Show last N audit log entries

**Example:** `!logs 10`

**Steps:**
1. Read last N rows from Google Sheets "AuditLog" tab
2. Format as list:
   ```
   📊 Last 10 Audit Entries
   
   [2026-05-03 08:15] +92300... | "What is leave policy?" | allowed
   [2026-05-03 08:10] +92301... | "!list" | allowed
   [2026-05-03 08:05] +92399... | "Hello" | blocked
   ...
   ```
3. Send response

---

### !write kb <category> <topic> <content>
**Purpose:** Add or update knowledge base entry

**Example:** `!write kb HR "Leave Policy" "Employees get 18 days annual leave..."`

**Steps:**
1. Check if entry exists in Google Sheets "KnowledgeBase" tab
2. If exists, update `content` and `last_updated`
3. If not exists, add new row:
   - category: HR/IT/Finance/General
   - topic: topic name
   - content: full content text
   - tags: auto-generate from topic (comma-separated)
   - last_updated: current timestamp
4. Sync to local cache and markdown files
5. Respond: "✅ Knowledge base updated: HR > Leave Policy"

---

### !kb list
**Purpose:** List all knowledge base entries

**Example:** `!kb list`

**Steps:**
1. Read all rows from Google Sheets "KnowledgeBase" tab
2. Format by category:
   ```
   📚 Knowledge Base Entries
   
   HR:
   - Leave Policy (updated 2 days ago)
   - Attendance Rules (updated 1 week ago)
   
   IT:
   - VPN Setup (updated 3 days ago)
   - Software Access (updated 1 month ago)
   
   Total: 12 entries
   ```
3. Send response

---

### !sync
**Purpose:** Force immediate sync from Google Sheets to local cache

**Example:** `!sync`

**Steps:**
1. Trigger `syncSheetsToLocal()` function
2. Pull data from all tabs: Employees, AuditLog, KnowledgeBase, Restrictions
3. Update local SQLite cache
4. Respond: "✅ Sync completed. Cache updated."

---

### !help
**Purpose:** Show all admin commands

**Example:** `!help`

**Response:**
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

---

### Unknown Command
If admin sends `!` command that doesn't match any above:
- Respond: "❓ Unknown command. Send !help for a list of admin commands."

## Error Handling
- If Google Sheets write fails, respond: "⚠️ Failed to update Google Sheets. Please try again."
- If validation fails (invalid phone, missing parameters), respond with specific error
- All errors logged to AuditLog

## Logging
All admin commands logged to Google Sheets "AuditLog" tab with:
- Full command text
- Result (success/failure)
- Changes made

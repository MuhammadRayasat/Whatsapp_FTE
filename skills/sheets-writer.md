# Skill: Sheets Writer

## Purpose
Provide write access to Google Sheets for admin users only. Allows admin to update data directly via WhatsApp.

## Trigger
When admin sends a command starting with `!write`

## Permission Check
- **CRITICAL:** Verify `$USER_ROLE === 'admin'`
- If user is NOT admin:
  - Respond: "🔒 This action requires admin privileges. Please contact your system administrator."
  - Log attempt as 'unauthorized_write_attempt'
  - STOP processing

## Commands

### !write employees <phone> "<name>" <department> <role>
**Purpose:** Add or update employee record

**Example:** `!write employees +923001234567 "Ali Ahmed" HR readonly`

**Steps:**
1. Verify admin permission
2. Validate inputs:
   - Phone: E.164 format
   - Name: Non-empty string
   - Department: Valid department name
   - Role: 'admin' or 'readonly'
3. Check if employee exists in Google Sheets "Employees" tab
4. If exists:
   - Update row with new data
   - Update `last_updated` timestamp
5. If not exists:
   - Append new row:
     - phone, name, department, role
     - is_active: TRUE
     - created_at: current timestamp
     - added_by: admin's phone
6. Sync to local cache
7. Respond: "✅ Employee record updated: Ali Ahmed"
8. Log to AuditLog

---

### !write kb <category> <topic> <content>
**Purpose:** Add or update knowledge base entry

**Example:** `!write kb HR "Leave Policy" "Employees get 18 days annual leave per year. Leave must be approved 3 days in advance..."`

**Steps:**
1. Verify admin permission
2. Validate inputs:
   - Category: HR/IT/Finance/General
   - Topic: Non-empty string
   - Content: Non-empty string (max 5000 chars)
3. Auto-generate tags from topic (extract keywords)
4. Check if entry exists in Google Sheets "KnowledgeBase" tab
5. If exists:
   - Update `content` column
   - Update `last_updated` timestamp
6. If not exists:
   - Append new row:
     - category, topic, content, tags
     - last_updated: current timestamp
7. Sync to local cache and markdown files
8. Respond: "✅ Knowledge base updated: HR > Leave Policy"
9. Log to AuditLog

---

### !write audit <note>
**Purpose:** Manual audit entry (for admin notes)

**Example:** `!write audit "System maintenance completed"`

**Steps:**
1. Verify admin permission
2. Append row to Google Sheets "AuditLog" tab:
   - timestamp: current datetime
   - phone: admin's phone
   - message: "ADMIN_NOTE"
   - response: note text
   - access_result: 'admin_manual_entry'
3. Respond: "✅ Audit note added"

---

## Data Validation

Before writing to Google Sheets:
- **Phone numbers:** Must be E.164 format (+923001234567)
- **Names:** 2-100 characters, letters and spaces only
- **Departments:** Must match predefined list (HR, IT, Finance, Operations, etc.)
- **Roles:** Only 'admin' or 'readonly'
- **Content:** Max 5000 characters
- **No SQL injection:** Sanitize all inputs
- **No special characters:** Remove/escape dangerous characters

## Error Handling

**If Google Sheets API fails:**
- Respond: "⚠️ Failed to write to Google Sheets. Please try again."
- Log error with full details
- Do NOT write to local cache (Sheets is source of truth)

**If validation fails:**
- Respond with specific error: "❌ Invalid phone format. Use E.164 format (+923001234567)"
- Do not proceed with write

**If quota exceeded:**
- Respond: "⚠️ Google Sheets API quota exceeded. Please try again in a few minutes."
- Log error

## Write Confirmation

After successful write:
1. Read back the written data from Sheets (verify write succeeded)
2. Sync to local cache immediately
3. Confirm to admin with details of what was written

## Security Measures

1. **Double-check admin role** before ANY write operation
2. **Log all write operations** with full details
3. **Validate all inputs** before writing
4. **Never expose service account credentials**
5. **Rate limit writes:** Max 10 writes per minute per admin
6. **Backup before destructive operations** (future enhancement)

## Sync After Write

After every successful write:
- Immediately sync affected tab to local cache
- Update cache timestamp
- Verify sync succeeded

## Logging

All write operations logged to AuditLog with:
- Full command text
- Data written (summary)
- Target tab and row
- Success/failure status
- Error details (if failed)
- Admin who performed the write

## Response Format

Success:
```
✅ [Action] completed
Data: [Summary of what was written]
Synced to cache: Yes
```

Failure:
```
❌ [Action] failed
Reason: [Error message]
Please try again or contact support.
```

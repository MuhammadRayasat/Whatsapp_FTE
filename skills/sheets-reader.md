# Skill: Sheets Reader

## Purpose
Provide read-only access to Google Sheets data for employees. Generate reports and retrieve specific information.

## Trigger
When employee sends a command starting with `!report` or `!data` or `!my`

## Permission Check
- Verify `$USER_ROLE` is 'readonly' or 'admin'
- If not verified, this skill should not run (access-control handles this)

## Commands

### !report employees
**Purpose:** Show employee count by department

**Example:** `!report employees`

**Steps:**
1. Read all rows from Google Sheets "Employees" tab where `is_active = TRUE`
2. Group by department
3. Count employees per department
4. Format response:
   ```
   📊 Employee Report
   
   HR: 5 employees
   IT: 8 employees
   Finance: 3 employees
   Operations: 12 employees
   
   Total: 28 active employees
   ```
5. Send response
6. Log to AuditLog

---

### !data <query>
**Purpose:** Search Google Sheets KnowledgeBase tab

**Example:** `!data leave policy`

**Steps:**
1. Parse query keywords
2. Search Google Sheets "KnowledgeBase" tab
3. Match in `topic`, `content`, and `tags` columns
4. Return top 3 matches
5. Format response:
   ```
   🔍 Search Results for "leave policy"
   
   1. Leave Policy (HR)
      Employees get 18 days annual leave per year...
      Last updated: 2 days ago
   
   2. Eid Leave (HR)
      3 days for Eid ul-Fitr, 2 days for Eid ul-Adha...
      Last updated: 1 week ago
   
   Found 2 results
   ```
6. Send response
7. Log to AuditLog

---

### !my info
**Purpose:** Show employee's own record from Sheets

**Example:** `!my info`

**Steps:**
1. Get employee's phone from `$USER_PHONE`
2. Read their row from Google Sheets "Employees" tab
3. Format response:
   ```
   👤 Your Employee Information
   
   Name: Ali Ahmed
   Phone: +923001234567
   Department: HR
   Role: readonly
   Status: Active
   Joined: 2025-01-15
   ```
4. Send response
5. Log to AuditLog

**Privacy:** Employee can ONLY see their own data, not others'

---

## Data Access Rules

**Employees CAN read:**
- Employee count by department (aggregated data)
- Knowledge base entries (all)
- Their own employee record
- Public company information

**Employees CANNOT read:**
- Other employees' personal details
- Full employee list with names/phones
- Audit logs
- Restricted topics
- Admin-only data

## Error Handling

**If Google Sheets API fails:**
- Fallback to local SQLite cache
- Add warning: "⚠️ Using cached data from [X] minutes ago."

**If data not found:**
- Respond: "❌ No results found for your query."

**If employee tries to access restricted data:**
- Respond: "🔒 This information is restricted. Please contact HR directly."
- Log attempt as 'blocked_restricted_access'

## Response Formatting
- Use emojis for visual clarity (📊 🔍 👤 ✅ ❌)
- Keep responses concise (under 2000 characters)
- Use bullet points and tables for readability
- Always include data freshness indicator

## Logging
All read operations logged to AuditLog:
- Command used
- Data accessed
- Results returned (summary, not full data)
- Data source (Sheets/cache)

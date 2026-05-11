# Skill: Knowledge Query

## Purpose
Answer employee questions using AI (OpenClaw's LLM) with context from Google Sheets knowledge base and local markdown files.

## Trigger
For non-admin-command messages from allowed users (after access-control passes).

## Steps

### 1. Extract User Query
- Get the full message text from employee
- Clean and normalize the query
- Detect language (English/Urdu)

### 2. Search Knowledge Base

**Primary Source: Google Sheets "KnowledgeBase" tab**
- Search in `topic` and `content` columns
- Match keywords from user query
- Score results by relevance
- Get top 3 matching entries

**Fallback Source: Local markdown files**
- If Google Sheets returns no results or API fails
- Search in `knowledge-base/` folder
- Use `searchKnowledgeBase()` function from `src/kb/loader.ts`
- Match by tags and content

**Combined Results:**
- Merge results from both sources
- Prioritize Google Sheets data (more up-to-date)
- Concatenate top 3 results as context

### 3. Check Restrictions
- Check if query contains restricted topics
- Read from Google Sheets "Restrictions" tab or local cache
- If restricted topic detected AND user is NOT admin:
  - Respond: "🔒 This information is restricted. Please contact HR directly."
  - Log as 'blocked_restricted_topic'
  - STOP processing

### 4. Call OpenClaw LLM
**Use OpenClaw's built-in LLM (already configured with Gemini)**

Send to LLM:
```
System Context:
You are Unity Systems internal assistant. Answer ONLY based on the context provided below.
If the answer is not in the context, say: "I don't have that information. Please contact HR directly."
Do NOT make up any information.
Respond in the same language as the question (English/Urdu).

--- KNOWLEDGE BASE CONTEXT ---
[Insert top 3 matching KB entries here]
--- END CONTEXT ---

Employee Question: [User's query]
```

**LLM Configuration:**
- Use OpenClaw's default model (9router/gemini/gemini-3.1-flash-lite-preview)
- Temperature: 0.2 (factual, not creative)
- Max tokens: 500
- Response should be concise and professional

### 5. Format Response
- Get AI response from OpenClaw LLM
- Add helpful formatting:
  - Use bullet points for lists
  - Add emojis for clarity (✅ ❌ 📋 etc.)
  - Keep response under 4000 characters (WhatsApp limit)

### 6. Send Response
- Send formatted response to employee via WhatsApp
- If response is too long, split into multiple messages

### 7. Log Query
- Log to Google Sheets "AuditLog" tab:
  - timestamp: current datetime
  - phone: employee's phone
  - message: user's query (first 200 chars)
  - response: AI response (first 200 chars)
  - access_result: 'answered'

## Example Flows

### Example 1: Leave Policy Query
```
Employee: "What is the annual leave policy?"

1. Search KB → Find "Leave Policy" entry in Sheets
2. Context: "Employees get 18 days annual leave per year..."
3. LLM Response: 
   "📋 Unity Systems Leave Policy:
   
   ✅ Annual Leave: 18 days per year
   ✅ Eid Leave: 3 days (Eid ul-Fitr), 2 days (Eid ul-Adha)
   ✅ Sick Leave: 10 days per year
   
   To apply, log into HR portal at hr.unitysystems.internal"
4. Send to employee
5. Log to AuditLog
```

### Example 2: Off-Topic Query
```
Employee: "What is the weather today?"

1. Search KB → No results
2. Context: Empty
3. LLM Response: "I don't have that information. I can only answer questions about Unity Systems company policies and procedures."
4. Send to employee
5. Log to AuditLog
```

### Example 3: Restricted Topic
```
Employee (readonly): "What is Ali's salary?"

1. Detect "salary" in query
2. Check Restrictions tab → "salary" is restricted
3. User role = 'readonly' (not admin)
4. Respond: "🔒 This information is restricted. Please contact HR directly."
5. Log as 'blocked_restricted_topic'
6. STOP (don't call LLM)
```

## Error Handling

**If Google Sheets API fails:**
- Use local cache (SQLite + markdown files)
- Add warning: "⚠️ Using cached data. May not be up-to-date."

**If local cache also fails:**
- Respond: "⚠️ Knowledge base temporarily unavailable. Please try again in a few minutes."
- Log error for admin review

**If LLM fails:**
- Respond: "⚠️ AI service temporarily unavailable. Please try again or contact HR directly."
- Log error

**If no relevant information found:**
- LLM will respond: "I don't have that information. Please contact HR directly."
- This is expected behavior, not an error

## Performance Optimization
- Use local cache for fast reads (avoid Sheets API on every query)
- Cache LLM responses for common queries (5 minute TTL)
- Limit context to top 3 KB entries (avoid token limits)

## Logging
Every query logged with:
- Full query text
- KB entries used as context
- LLM response
- Response time
- Data source (Sheets/cache/markdown)

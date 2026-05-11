# Restricted Topics

These topics are BLOCKED for read-only employees. Only ADMIN can access this information.

## Default Restrictions

### 1. Individual Salary Details
- **Reason:** Privacy and confidentiality
- **Blocked queries:** "What is X's salary?", "How much does Y earn?", "Salary of Z"
- **Allowed:** General salary policy, pay scales, benefits overview

### 2. Disciplinary Records
- **Reason:** Confidential HR matter
- **Blocked queries:** "Has X been warned?", "Disciplinary action against Y"
- **Allowed:** General disciplinary policy

### 3. Personal Contact Information
- **Reason:** Privacy protection
- **Blocked queries:** "What is X's home address?", "Y's personal phone number"
- **Allowed:** Office contact info, department emails

### 4. System Credentials
- **Reason:** Security
- **Blocked queries:** "What is the admin password?", "Database credentials", "API keys"
- **Allowed:** How to request access, password reset procedures

### 5. Confidential Projects
- **Reason:** Business confidentiality
- **Blocked queries:** Queries about unreleased products, confidential client info
- **Allowed:** Public project information

## Admin Override

Admin can:
- View all restricted information
- Add new restrictions via `!restrict <topic>` command
- Remove restrictions via `!unrestrict <topic>` command
- Update restriction reasons

## Response to Blocked Queries

When a read-only employee asks about a restricted topic:
```
🔒 This information is restricted. Please contact HR directly for assistance.
```

## Logging

All attempts to access restricted topics are logged to AuditLog with:
- Timestamp
- Employee phone
- Query text
- Access result: BLOCKED_RESTRICTED_TOPIC

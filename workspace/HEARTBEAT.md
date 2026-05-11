# Heartbeat

Run every 5 minutes (300 seconds) to maintain system health.

## Health Checks

### 1. WhatsApp Connection
- Check if WhatsApp Web session is active
- If disconnected, log error and attempt reconnect
- Status: CONNECTED | DISCONNECTED

### 2. Google Sheets API
- Ping Google Sheets API with test read
- Check service account access
- Verify Sheet ID is valid
- Status: REACHABLE | UNREACHABLE

### 3. Knowledge Base
- Check if local KB files are accessible
- Verify knowledge-base/index.json exists
- Status: AVAILABLE | UNAVAILABLE

## Response Format

If all checks pass:
```
HEARTBEAT_OK
- WhatsApp: CONNECTED
- Sheets API: REACHABLE
- Knowledge Base: AVAILABLE
```

If any check fails:
```
HEARTBEAT_WARNING
- WhatsApp: CONNECTED
- Sheets API: UNREACHABLE (using local KB)
- Knowledge Base: AVAILABLE
```

## Actions on Failure

- **WhatsApp disconnected:** Attempt reconnect, notify admin
- **Sheets API unreachable:** Use local KB fallback, log warning
- **KB unavailable:** Use Sheets only, notify admin

## Logging

Log heartbeat status to:
- Console (for monitoring)
- If critical failure, send alert to admin via WhatsApp

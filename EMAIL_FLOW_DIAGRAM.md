# 📊 Automatic Email Flow Diagram

## Visual Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER MAKES AI CALL                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              BLAND.AI PROCESSES CALL                         │
│  • Makes phone call                                          │
│  • Records conversation                                      │
│  • Generates summary                                         │
│  • Marks as "completed"                                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│         USER OPENS CALL DETAILS (or auto-refresh)            │
│  GET /api/ai-calls/[id]                                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              FETCH LATEST CALL STATUS                        │
│  • Query Bland.ai API                                        │
│  • Get recording URL                                         │
│  • Get summary                                               │
│  • Get transcript                                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              UPDATE DATABASE                                 │
│  • Save status = "completed"                                 │
│  • Save summary                                              │
│  • Save recording URL                                        │
│  • Save transcript                                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              CHECK AUTO-EMAIL CONDITIONS                     │
│  ✓ Status = "completed"?                                    │
│  ✓ Has summary?                                              │
│  ✓ Email not sent yet?                                       │
│  ✓ Contact has email?                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
                 ALL YES? ──────────────────┐
                      │                      │
                     YES                    NO
                      │                      │
                      ▼                      ▼
┌──────────────────────────────┐  ┌─────────────────────┐
│   GENERATE EMAIL WITH AI     │  │  SKIP EMAIL SEND    │
│  • Use Gemini AI             │  │  • Return call data │
│  • Create personalized text  │  └─────────────────────┘
│  • Include summary           │
│  • Include next steps        │
│  • Natural tone              │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│      SEND EMAIL VIA SMTP     │
│  • Connect to SMTP server    │
│  • Send to contact email     │
│  • Include HTML formatting   │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│    UPDATE DATABASE           │
│  • emailSent = true          │
│  • emailSentAt = timestamp   │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│    LOG SUCCESS               │
│  ✅ Auto-sent email to:      │
│     user@example.com         │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│    UPDATE UI                 │
│  • Show "Email Sent" badge   │
│  • Show timestamp            │
│  • Update call object        │
└──────────────────────────────┘
```

---

## Condition Check Details

```
┌─────────────────────────────────────────────────────────────┐
│              AUTO-EMAIL CONDITION CHECKER                    │
└─────────────────────────────────────────────────────────────┘

IF (
    call.status === 'completed'           ✓ Call finished
    AND
    call.summary !== null                 ✓ Has summary text
    AND
    call.emailSent === false              ✓ Not sent before
    AND
    (call.Lead.email OR call.Customer.email)  ✓ Has recipient
)
THEN
    → Send automatic email
ELSE
    → Skip (don't send)
```

---

## Timeline Example

```
Time    Event                           Action
─────────────────────────────────────────────────────────────
00:00   User clicks "Make AI Call"      → Call initiated
00:05   Bland.ai connects call          → Ringing
00:10   Call answered                   → In progress
01:30   Call ends                       → Processing
01:35   Bland.ai generates summary      → Status: completed
01:40   User opens call details         → Fetch from API
01:41   System checks conditions        → All ✓
01:42   Gemini generates email          → 3 seconds
01:45   Email sent via SMTP             → 2 seconds
01:47   Database updated                → emailSent = true
01:47   UI shows "Email Sent"           → Badge appears
01:50   Email arrives in inbox          → User receives
```

---

## What Happens Where

### Frontend (Browser)
```
1. User opens call details
2. Calls GET /api/ai-calls/[id]
3. Receives updated call data
4. Shows "Email Sent" badge if emailSent = true
```

### Backend (API Route)
```
1. Receives GET request
2. Fetches call from database
3. Fetches latest from Bland.ai
4. Updates database
5. Checks email conditions
6. Generates email with AI
7. Sends email via SMTP
8. Updates emailSent flag
9. Returns call data
```

### Database
```
Before:
  status: "completed"
  summary: "User called about..."
  emailSent: false
  emailSentAt: null

After:
  status: "completed"
  summary: "User called about..."
  emailSent: true              ← Updated
  emailSentAt: "2025-11-01..."  ← Updated
```

---

## Error Handling

```
┌─────────────────────────────────────────────────────────────┐
│                    ERROR SCENARIOS                           │
└─────────────────────────────────────────────────────────────┘

Scenario 1: SMTP Error
  ├─ Email send fails
  ├─ Error logged to console
  ├─ emailSent stays false
  └─ User can retry manually

Scenario 2: Gemini AI Error
  ├─ Email generation fails
  ├─ Error logged to console
  ├─ emailSent stays false
  └─ User can retry manually

Scenario 3: No Contact Email
  ├─ Condition check fails
  ├─ Email not attempted
  ├─ No error logged
  └─ Silent skip

Scenario 4: Already Sent
  ├─ emailSent = true
  ├─ Condition check fails
  ├─ Email not attempted
  └─ Prevents duplicates
```

---

## Monitoring Points

### Where to Check

1. **Browser Console** (F12)
   ```
   ✅ Auto-sent follow-up email to: user@example.com
   ```

2. **Terminal** (npm run dev)
   ```
   ✅ Call updated: abc123 - Status: completed
   🤖 Generating personalized email with Gemini AI...
   Email sent successfully: <message-id>
   ```

3. **Database** (SQL)
   ```sql
   SELECT emailSent, emailSentAt FROM "AICall" WHERE id = 'abc123';
   ```

4. **UI** (Call Details)
   ```
   [✓ Email Sent] badge
   "Email sent on Nov 1, 2025 at 1:47 PM"
   ```

5. **Email Inbox**
   ```
   Subject: Great speaking with you, John!
   From: your-company@example.com
   ```

---

## Success Indicators

✅ **Console Log**: "Auto-sent follow-up email"  
✅ **Database**: `emailSent = true`  
✅ **UI**: "Email Sent" badge visible  
✅ **Inbox**: Email received  
✅ **No Errors**: Clean console output  

**All 5 = Perfect! 🎉**

---

## Quick Reference

| Check | Location | Expected |
|-------|----------|----------|
| Call Status | Database | `completed` |
| Has Summary | Database | Not NULL |
| Email Sent | Database | `true` |
| Email Time | Database | Recent timestamp |
| Console Log | Browser F12 | "Auto-sent email" |
| UI Badge | Call Details | "Email Sent" |
| Email | Inbox | Received |

---

**Visual Guide Version**: 1.0  
**Last Updated**: November 1, 2025

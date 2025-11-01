# 📊 Bland.ai Data Reference

## Complete Data Available from Bland.ai API

### Call Status Response

When you fetch call details from Bland.ai, you get a comprehensive response with the following data:

```json
{
  "call_id": "1887e61e-fc4d-4acb-89b4-632bc8f2d991",
  "c_id": "1887e61e-fc4d-4acb-89b4-632bc8f2d991",
  "created_at": "2025-11-01T12:13:29.372Z",
  "updated_at": "2025-11-01T12:14:45.981Z",
  "call_length": 0.816666666666667,
  "to": "+918260542544",
  "from": "+13185088090",
  "inbound": false,
  "max_duration": 10,
  "metadata": {
    "leadId": "24dbc570-9ce0-4caa-9a6d-93269069106b",
    "userId": "c47ed896-60fa-4b5d-88b3-d5d33bdd7674",
    "templateName": "Custom Task"
  },
  "variables": {
    "now": "Saturday, November 1, 2025 5:13 AM",
    "now_utc": "Saturday, November 1, 2025 12:13 PM",
    "short_from": "3185088090",
    "short_to": "8260542544",
    "from": "+13185088090",
    "to": "+918260542544",
    "call_id": "1887e61e-fc4d-4acb-89b4-632bc8f2d991",
    "phone_number": "+918260542544",
    "country": "IN",
    "language": "English",
    "metadata": {},
    "timestamp": "2025-11-01T05:13:50-07:00",
    "timezone": "America/Los_Angeles"
  },
  "start_time": null,
  "completed": true,
  "queue_status": "complete",
  "error_message": null,
  "answered_by": "unknown",
  "batch_id": null,
  "started_at": "2025-11-01T12:13:49.000Z",
  "record": true,
  "recording_url": "https://api.bland.ai/v1/recordings/...",
  "summary": "The user initiated a call with the technical support team...",
  "local_dialing": false,
  "price": 0.074,
  "call_ended_by": "ASSISTANT",
  "analysis": null,
  "analysis_schema": null,
  "transferred_to": null,
  "transferred_at": null,
  "pathway_tags": [],
  "status": "completed",
  "recording_expiration": null,
  "pathway_id": null,
  "citation_schema_ids": [],
  "warm_transfer_call": null,
  "pathway_logs": null,
  "version_number": null,
  "is_proxy_agent_call": false,
  "warm_transfer_calls": null,
  "concatenated_transcript": "user: हाई \n assistant: Hi there!...",
  "transcripts": [
    {
      "id": 389136640,
      "user": "user",
      "text": "हाई",
      "created_at": "2025-11-01T12:13:52.695Z"
    },
    {
      "id": 389136683,
      "user": "assistant",
      "text": "Hi there! This is Shree from Bytix Agency...",
      "created_at": "2025-11-01T12:13:57.938Z"
    }
  ]
}
```

---

## Data Fields Breakdown

### 1. **Basic Call Information**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `call_id` | string | Unique call identifier | `"1887e61e-fc4d..."` |
| `c_id` | string | Alternative call ID | Same as call_id |
| `status` | string | Call status | `"completed"`, `"failed"`, `"in-progress"` |
| `queue_status` | string | Queue status | `"complete"`, `"queued"` |
| `completed` | boolean | Is call completed | `true` / `false` |

### 2. **Timing Information**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `created_at` | datetime | When call was created | `"2025-11-01T12:13:29.372Z"` |
| `updated_at` | datetime | Last update time | `"2025-11-01T12:14:45.981Z"` |
| `started_at` | datetime | When call started | `"2025-11-01T12:13:49.000Z"` |
| `end_at` | datetime | When call ended | `"2025-11-01T12:14:38.000Z"` |
| `call_length` | number | Duration in minutes | `0.816666666666667` (≈49 seconds) |
| `corrected_duration` | string | Duration in seconds | `"49"` |
| `max_duration` | number | Max allowed duration | `10` (minutes) |

### 3. **Phone Numbers**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `to` | string | Recipient phone | `"+918260542544"` |
| `from` | string | Caller phone | `"+13185088090"` |
| `short_to` | string | Short format | `"8260542544"` |
| `short_from` | string | Short format | `"3185088090"` |
| `phone_number` | string | Target number | `"+918260542544"` |
| `country` | string | Country code | `"IN"` (India) |

### 4. **Call Outcome**

| Field | Type | Description | Possible Values |
|-------|------|-------------|-----------------|
| `answered_by` | string | Who answered | `"human"`, `"voicemail"`, `"unknown"` |
| `call_ended_by` | string | Who ended call | `"ASSISTANT"`, `"USER"`, `"SYSTEM"` |
| `error_message` | string | Error if failed | `null` or error text |
| `inbound` | boolean | Is inbound call | `true` / `false` |

### 5. **Recording & Media**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `recording_url` | string | Audio recording URL | `"https://api.bland.ai/v1/recordings/..."` |
| `record` | boolean | Was call recorded | `true` / `false` |
| `recording_expiration` | datetime | When recording expires | `null` or datetime |

### 6. **AI Analysis**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `summary` | string | AI-generated summary | `"The user initiated a call..."` |
| `analysis` | object | Custom analysis | `null` or analysis object |
| `analysis_schema` | object | Analysis schema used | `null` or schema |

### 7. **Transcript**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `concatenated_transcript` | string | Full transcript text | `"user: Hi\nassistant: Hello..."` |
| `transcripts` | array | Detailed transcript | Array of transcript objects |

**Transcript Object:**
```json
{
  "id": 389136640,
  "user": "user",
  "text": "हाई",
  "created_at": "2025-11-01T12:13:52.695Z",
  "timestamp": 3.5
}
```

### 8. **Cost & Billing**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `price` | number | Call cost in USD | `0.074` ($0.074) |

### 9. **Advanced Features**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `transferred_to` | string | Transfer destination | `null` or phone number |
| `transferred_at` | datetime | When transferred | `null` or datetime |
| `warm_transfer_call` | object | Transfer details | `null` or object |
| `warm_transfer_calls` | array | Multiple transfers | `null` or array |
| `pathway_id` | string | Pathway used | `null` or pathway ID |
| `pathway_tags` | array | Pathway tags | `[]` or tags array |
| `pathway_logs` | array | Pathway execution logs | `null` or logs |
| `batch_id` | string | Batch call ID | `null` or batch ID |
| `is_proxy_agent_call` | boolean | Is proxy call | `true` / `false` |
| `version_number` | number | API version | `null` or version |

### 10. **Custom Data**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `metadata` | object | Custom metadata | `{"leadId": "...", "userId": "..."}` |
| `variables` | object | Call variables | `{"language": "English", ...}` |

---

## What We Currently Use

### ✅ Currently Extracted

1. **Basic Info**
   - `call_id` → `blandCallId`
   - `status` → `status`
   - `phone_number` → `phoneNumber`

2. **Timing**
   - `call_length` → `callLength`
   - `created_at` → `createdAt`

3. **Outcome**
   - `answered_by` → `answeredBy`
   - `summary` → `summary`

4. **Recording**
   - `recording_url` → `recordingUrl`

5. **Transcript**
   - `transcripts` → `CallTranscript` table

6. **Analysis** (if available)
   - `analysis.call_successful` → `callSuccessful`
   - `analysis.user_engaged` → `userEngaged`
   - `analysis.user_sentiment` → `userSentiment`
   - `analysis.next_steps` → `nextSteps`

---

## Additional Data You Can Extract

### 🔮 Not Currently Used (But Available)

1. **Cost Tracking**
   ```typescript
   price: number // Call cost in USD
   ```

2. **Call End Reason**
   ```typescript
   call_ended_by: "ASSISTANT" | "USER" | "SYSTEM"
   ```

3. **Transfer Information**
   ```typescript
   transferred_to: string | null
   transferred_at: datetime | null
   ```

4. **Detailed Timing**
   ```typescript
   started_at: datetime
   end_at: datetime
   corrected_duration: string
   ```

5. **Geographic Info**
   ```typescript
   country: string // "IN", "US", etc.
   timezone: string
   ```

6. **Call Direction**
   ```typescript
   inbound: boolean // true for incoming calls
   ```

7. **Batch Information**
   ```typescript
   batch_id: string | null // For bulk calls
   ```

8. **Pathway Data**
   ```typescript
   pathway_id: string | null
   pathway_tags: string[]
   pathway_logs: object[] | null
   ```

9. **Error Details**
   ```typescript
   error_message: string | null
   ```

10. **Recording Expiration**
    ```typescript
    recording_expiration: datetime | null
    ```

---

## How to Extract Additional Data

### Example: Add Cost Tracking

**1. Update Database Schema**
```prisma
model AICall {
  // ... existing fields
  price         Float?    // Call cost
  callEndedBy   String?   // Who ended the call
  country       String?   // Country code
}
```

**2. Update API Route**
```typescript
// In src/app/api/ai-calls/[id]/route.ts
const { data: updateData, error: updateError } = await supabaseAdmin
  .from('AICall')
  .update({
    status: blandStatus.status,
    callLength: blandStatus.call_length,
    recordingUrl: recordingUrl,
    summary: blandStatus.summary,
    answeredBy: blandStatus.answered_by,
    // Add new fields
    price: blandStatus.price,
    callEndedBy: blandStatus.call_ended_by,
    country: blandStatus.variables?.country,
    updatedAt: new Date().toISOString()
  })
  .eq('id', id)
  .select()
```

**3. Display in UI**
```typescript
// In call-details-dialog.tsx
<div>
  <Label>Call Cost</Label>
  <p>${call.price?.toFixed(3)}</p>
</div>
```

---

## Useful Data Combinations

### 1. **Cost Analysis Dashboard**
```typescript
// Track total call costs
SELECT 
  SUM(price) as total_cost,
  COUNT(*) as total_calls,
  AVG(price) as avg_cost_per_call
FROM "AICall"
WHERE status = 'completed'
```

### 2. **Call Quality Metrics**
```typescript
// Analyze call endings
SELECT 
  call_ended_by,
  COUNT(*) as count,
  AVG(call_length) as avg_duration
FROM "AICall"
GROUP BY call_ended_by
```

### 3. **Geographic Analysis**
```typescript
// Calls by country
SELECT 
  country,
  COUNT(*) as calls,
  AVG(call_length) as avg_duration,
  SUM(price) as total_cost
FROM "AICall"
GROUP BY country
```

### 4. **Answer Rate Analysis**
```typescript
// Human vs Voicemail
SELECT 
  answered_by,
  COUNT(*) as count,
  ROUND(COUNT(*)::numeric / SUM(COUNT(*)) OVER () * 100, 2) as percentage
FROM "AICall"
WHERE status = 'completed'
GROUP BY answered_by
```

---

## API Endpoints

### Get Call Status
```bash
GET https://api.bland.ai/v1/calls/{call_id}
Headers:
  Authorization: {your_api_key}
```

### Get Recording
```bash
GET https://api.bland.ai/v1/recordings/{call_id}:{recording_id}
Headers:
  Authorization: {your_api_key}
```

---

## Best Practices

### 1. **Store What You Need**
Don't store everything - only extract data you'll actually use.

### 2. **Cost Tracking**
Always store `price` for billing and analytics.

### 3. **Error Handling**
Store `error_message` to debug failed calls.

### 4. **Call Quality**
Track `answered_by` and `call_ended_by` for quality metrics.

### 5. **Geographic Data**
Store `country` for regional analysis.

---

## Example: Full Data Extraction

```typescript
// Complete extraction example
const callData = {
  // Basic
  blandCallId: blandStatus.call_id,
  status: blandStatus.status,
  phoneNumber: blandStatus.to,
  
  // Timing
  callLength: blandStatus.call_length,
  startedAt: blandStatus.started_at,
  endedAt: blandStatus.end_at,
  
  // Outcome
  answeredBy: blandStatus.answered_by,
  callEndedBy: blandStatus.call_ended_by,
  
  // Content
  summary: blandStatus.summary,
  recordingUrl: blandStatus.recording_url,
  
  // Cost
  price: blandStatus.price,
  
  // Geographic
  country: blandStatus.variables?.country,
  
  // Error
  errorMessage: blandStatus.error_message,
  
  // Transfer
  transferredTo: blandStatus.transferred_to,
  transferredAt: blandStatus.transferred_at
}
```

---

**Last Updated**: November 1, 2025  
**Bland.ai API Version**: v1  
**Documentation**: https://docs.bland.ai

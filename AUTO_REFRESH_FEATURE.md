# Auto-Refresh Feature for AI Calls

## Overview

Added automatic polling/refreshing for AI call status updates. No more manual refreshing needed!

---

## Features Added

### 1. **AI Calls Page Auto-Refresh**

**Location:** `/dashboard/ai-calls`

**Behavior:**
- ✅ Automatically detects active calls (queued, ringing, in-progress)
- ✅ Polls every 5 seconds when active calls exist
- ✅ Shows "Auto-refreshing..." indicator
- ✅ Stops polling when all calls are completed/failed
- ✅ Shows toast notification when calls complete
- ✅ Silent refresh (no loading spinner during auto-refresh)

**Visual Indicators:**
- Spinning loader icon with "Auto-refreshing..." text
- Manual refresh button available anytime
- Console logs for debugging

### 2. **Call Details Dialog Auto-Refresh**

**Location:** Call details popup/modal

**Behavior:**
- ✅ Automatically refreshes when viewing an active call
- ✅ Polls every 5 seconds
- ✅ Updates status, duration, transcript, recording
- ✅ Stops when call completes
- ✅ Manual refresh button available

**Benefits:**
- See real-time call progress
- Recording appears automatically when ready
- Transcript updates as call progresses

---

## How It Works

### Polling Logic

```typescript
// Check if there are active calls
const hasActiveCalls = calls.some(call => 
  ['queued', 'ringing', 'in-progress'].includes(call.status)
)

// Start polling if active calls exist
if (hasActiveCalls) {
  const interval = setInterval(() => {
    fetchCalls(true) // Silent refresh
  }, 5000) // Every 5 seconds
  
  return () => clearInterval(interval) // Cleanup
}
```

### Smart Notifications

```typescript
// Detect newly completed calls
const newCompletedCalls = result.calls.filter((newCall) => 
  newCall.status === 'completed' && 
  previousActiveCalls.some(oldCall => oldCall.id === newCall.id)
)

if (newCompletedCalls.length > 0) {
  toast.success(`${newCompletedCalls.length} call(s) completed!`)
}
```

---

## User Experience

### Before (Manual Refresh):
1. Make AI call
2. See "queued" status
3. Wait...
4. **Manually click refresh** 🔄
5. See "in-progress"
6. Wait...
7. **Manually click refresh** 🔄
8. See "completed"

### After (Auto-Refresh):
1. Make AI call
2. See "queued" status
3. Wait... (auto-refreshing every 5s)
4. ✅ Automatically updates to "in-progress"
5. Wait... (auto-refreshing every 5s)
6. ✅ Automatically updates to "completed"
7. 🎉 Toast notification: "1 call(s) completed!"

---

## Performance Optimizations

### 1. **Silent Refresh**
- No loading spinner during auto-refresh
- Smooth user experience
- Only shows loading on manual refresh

### 2. **Smart Polling**
- Only polls when there are active calls
- Automatically stops when all calls complete
- Saves bandwidth and API calls

### 3. **Efficient Updates**
- Only updates changed data
- Minimal re-renders
- Console logs for debugging

---

## Console Logs

When auto-refresh is active, you'll see:

```
🔄 Starting auto-refresh for active calls...
🔄 Auto-refreshing call status...
🔄 Auto-refreshing call status...
✅ Call completed!
⏹️  Stopping auto-refresh
```

---

## Configuration

### Polling Interval

Default: **5 seconds**

To change, edit the interval in:
- `src/app/dashboard/ai-calls/page.tsx` (line ~90)
- `src/components/ai-calls/call-details-dialog.tsx` (line ~120)

```typescript
const interval = setInterval(() => {
  fetchCalls(true)
}, 5000) // Change this value (in milliseconds)
```

**Recommended values:**
- 3000 (3 seconds) - More responsive, more API calls
- 5000 (5 seconds) - Balanced (default)
- 10000 (10 seconds) - Less API calls, slower updates

---

## Testing

### Test Auto-Refresh:

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Make an AI call:**
   - Go to `/dashboard/leads`
   - Create a new lead with phone number
   - Enable "Make AI call immediately"
   - Submit

3. **Watch auto-refresh:**
   - Go to `/dashboard/ai-calls`
   - See "Auto-refreshing..." indicator
   - Watch status update automatically
   - Check console for logs

4. **Test call details:**
   - Click "View Details" on an active call
   - Watch it auto-refresh
   - See recording appear when ready

---

## Troubleshooting

### Auto-refresh not working?

**Check console logs:**
```
🔄 Starting auto-refresh for active calls...
```

If you don't see this, check:
1. Are there any active calls? (queued/ringing/in-progress)
2. Is the page still open?
3. Check browser console for errors

### Too many API calls?

**Increase polling interval:**
```typescript
// Change from 5000 to 10000 (10 seconds)
const interval = setInterval(() => {
  fetchCalls(true)
}, 10000)
```

### Want to disable auto-refresh?

**Comment out the useEffect:**
```typescript
// useEffect(() => {
//   // Auto-refresh polling code...
// }, [calls, isPolling])
```

---

## Benefits

✅ **Better UX** - No manual refreshing needed  
✅ **Real-time Updates** - See status changes immediately  
✅ **Smart Polling** - Only when needed  
✅ **Notifications** - Toast alerts for completed calls  
✅ **Performance** - Silent updates, no loading spinners  
✅ **Debugging** - Console logs for monitoring  

---

## Future Enhancements

Possible improvements:

1. **WebSocket Support** - Real-time updates without polling
2. **Configurable Interval** - User setting for refresh rate
3. **Pause/Resume** - Manual control over auto-refresh
4. **Battery Saver** - Slower polling when on battery
5. **Background Sync** - Update even when tab is inactive

---

## Related Files

- `src/app/dashboard/ai-calls/page.tsx` - Main AI calls page
- `src/components/ai-calls/call-details-dialog.tsx` - Call details modal
- `src/app/api/ai-calls/route.ts` - API endpoint
- `src/app/api/ai-calls/[id]/route.ts` - Single call API

---

**Enjoy automatic updates! No more manual refreshing! 🎉**

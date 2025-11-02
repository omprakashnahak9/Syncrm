# 📞 Order Confirmation System

Automated AI-powered order confirmation with voice calls and email notifications.

## 🎯 What It Does

1. **Customer places order** → System calls them automatically
2. **AI asks for confirmation** → "Can you confirm this order?"
3. **Customer responds** → "Yes" or "No"
4. **AI analyzes response** → Uses Gemini AI to understand intent
5. **Status updated** → "Order Placed" or "Order Cancelled"
6. **Email sent** → Confirmation or cancellation email

## 🚀 Quick Start

### For Existing Orders (Not Processed)

```bash
# Start your dev server
npm run dev

# Sync your order
node scripts/sync-order-confirmation.js SALE-20251102-0001
```

See [QUICK_START_ORDER_SYNC.md](./QUICK_START_ORDER_SYNC.md)

### For New Orders

Everything works automatically! Just create orders through POS.

## 📚 Documentation

- **[QUICK_START_ORDER_SYNC.md](./QUICK_START_ORDER_SYNC.md)** - 30-second guide to sync orders
- **[docs/ORDER_CONFIRMATION_SUMMARY.md](./docs/ORDER_CONFIRMATION_SUMMARY.md)** - Complete implementation overview
- **[docs/ORDER_CONFIRMATION_WORKFLOW.md](./docs/ORDER_CONFIRMATION_WORKFLOW.md)** - Detailed workflow documentation
- **[docs/SYNC_EXISTING_ORDERS.md](./docs/SYNC_EXISTING_ORDERS.md)** - Step-by-step sync guide

## 🛠️ Tools & Scripts

### Sync Order
```bash
node scripts/sync-order-confirmation.js <saleId>
```

### Test System
```bash
node scripts/test-order-sync.js
```

### View Transcript
```bash
curl http://localhost:3000/api/orders/<saleId>/call-transcript
```

## 🔑 Environment Variables

Required in `.env.local`:
```env
BLAND_AI_API_KEY=your_bland_ai_key
GEMINI_API_KEY=your_gemini_api_key
NEXTAUTH_URL=https://yourdomain.com
RESEND_API_KEY=your_resend_key
```

## 📡 API Endpoints

- `POST /api/orders/sync-confirmation` - Manually sync order
- `GET /api/orders/[id]/call-transcript` - View call transcript
- `POST /api/orders/confirmation-webhook` - Bland.ai webhook (automatic)

## 🎨 Status Flow

```
Order Created
    ↓
    ├─→ "Yes" → Order Placed + Confirmation Email
    └─→ "No"  → Order Cancelled + Cancellation Email
```

## 🐛 Troubleshooting

### Order shows "completed" but not processed?
```bash
node scripts/sync-order-confirmation.js YOUR_SALE_ID
```

### Want to see what was said in the call?
```bash
curl http://localhost:3000/api/orders/YOUR_SALE_ID/call-transcript
```

### System not working?
```bash
node scripts/test-order-sync.js
```

## 💡 How It Works

### The Magic: Gemini AI Analysis

Instead of simple keyword matching, the system:
1. Fetches complete conversation from Bland.ai
2. Sends transcript to Gemini AI
3. Gemini understands natural language and intent
4. Returns confident decision: confirmed or cancelled
5. System updates status and sends appropriate email

### Why This Is Better

- ✅ Understands natural language ("yeah sure" = confirmed)
- ✅ Handles variations and accents
- ✅ Provides reasoning for decisions
- ✅ More accurate than keyword matching
- ✅ Learns from context

## 🎉 Features

- ✅ Automatic AI voice calls
- ✅ Gemini AI conversation analysis
- ✅ Smart status updates
- ✅ Professional email notifications
- ✅ Manual sync for existing orders
- ✅ Call transcript viewer
- ✅ Comprehensive logging
- ✅ Error handling and fallbacks

## 📞 Support

Need help? Check the documentation files or review the logs when running sync commands.

## 🚦 Status

- ✅ Core system implemented
- ✅ AI analysis working
- ✅ Email notifications ready
- ✅ Manual sync available
- ✅ Documentation complete
- ✅ Ready to use!

---

**Next Steps:**
1. Sync your existing orders using the quick start guide
2. Test with new orders to see automatic flow
3. Monitor logs and adjust as needed

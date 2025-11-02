# 🚀 Quick Start: Sync Your Orders

## Problem
Orders show "completed" but status not updated and no email sent.

## Solution (30 seconds)

### Step 1: Make sure dev server is running
```bash
npm run dev
```

### Step 2: Run sync for your order
```bash
node scripts/sync-order-confirmation.js SALE-20251102-0001
```

### Step 3: Check the result
The script will show:
- ✅ Confirmed or ❌ Cancelled
- Updated order status
- Email sent confirmation

## That's it! 🎉

### For Multiple Orders
```bash
# Sync first order
node scripts/sync-order-confirmation.js SALE-20251102-0001

# Sync second order
node scripts/sync-order-confirmation.js SALE-20251102-0002
```

### Need Help?
- See `docs/SYNC_EXISTING_ORDERS.md` for detailed guide
- See `docs/ORDER_CONFIRMATION_SUMMARY.md` for complete overview
- Check call transcript: `GET /api/orders/[saleId]/call-transcript`

### Future Orders
All new orders will work automatically - no sync needed! ✨

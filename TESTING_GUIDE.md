# 🚀 DEX Testing Guide

## Quick Testing Checklist

### ✅ Step 1: Setup (5 minutes)

```bash
# Install dependencies
yarn install

# Terminal 1: Start local blockchain
yarn chain

# Terminal 2: Deploy contracts
yarn deploy

# Terminal 3: Start frontend
yarn start
```

Open http://localhost:3000

### ✅ Step 2: Get Test Tokens (2 minutes)

1. Go to **Debug Contracts** (`/debug`)
2. Find **MyToken** contract
   - Function: `mint`
   - to: `YOUR_WALLET_ADDRESS`
   - amount: `1000000000000000000000` (1000 tokens with 18 decimals)
   - Click **Send** 💸

3. Find **SimpleUSDC** contract
   - Function: `mint`
   - to: `YOUR_WALLET_ADDRESS`
   - amount: `1000000000` (1000 USDC with 6 decimals)
   - Click **Send** 💸

### ✅ Step 3: Add Liquidity (3 minutes)

1. Go to **DEX** page (`/dex`)
2. Click **Liquidity** tab
3. Enter amounts:
   - MTK Amount: `100`
   - sUSDC Amount: `200`
4. Click **Approve MTK** → Confirm ✅
5. Click **Approve sUSDC** → Confirm ✅
6. Click **Add Liquidity** → Confirm ✅

**Verify:**
- ✅ Pool Statistics shows: 100 MTK, 200 sUSDC
- ✅ Your Share shows: 100%
- ✅ LP tokens: 100

### ✅ Step 4: Test Swap (2 minutes)

1. Click **Swap** tab
2. Enter amount: `10` MTK
3. **Verify output appears automatically** (should show ~18.2 sUSDC)
4. **Verify rate** (should show ~1.82 sUSDC per MTK)
5. Click **Approve MTK** if needed
6. Click **Swap** → Confirm ✅

**Verify:**
- ✅ MTK balance decreased by 10
- ✅ sUSDC balance increased by ~18.2
- ✅ Pool reserves updated

### ✅ Step 5: Swap Back (2 minutes)

1. Click **⇅** flip button
2. Enter amount: `20` sUSDC
3. **Verify output** (should show MTK amount)
4. Click **Approve sUSDC** if needed
5. Click **Swap** → Confirm ✅

**Verify:**
- ✅ sUSDC balance decreased
- ✅ MTK balance increased
- ✅ Price changed (price impact!)

### ✅ Step 6: Remove Liquidity (2 minutes)

1. Click **Liquidity** tab
2. In "Remove Liquidity" section:
   - LP Token Amount: `50`
3. **Verify "You will receive"** section shows expected amounts
4. Click **Remove Liquidity** → Confirm ✅

**Verify:**
- ✅ LP tokens: Now 50 (was 100)
- ✅ Your Share: Now 50%
- ✅ Received both MTK and sUSDC back

## 🧪 Advanced Testing

### Test with Second Account

1. Open incognito window
2. Connect new wallet
3. Send ETH from faucet
4. Mint tokens for second account
5. Add liquidity → Verify both users show correct shares
6. Swap tokens → Verify reserves update
7. Remove liquidity → Verify proportional distribution

### Test Edge Cases

**Should FAIL:**
- ❌ Swap more than you have
- ❌ Remove more liquidity than you own
- ❌ Swap with empty pool
- ❌ Add liquidity without approval

**Should SUCCEED:**
- ✅ Multiple small swaps
- ✅ Add liquidity in exact pool ratio
- ✅ Remove all your liquidity

### Verify Math

**Pool starts:** 100 MTK × 200 sUSDC = 20,000 (k)

**After 10 MTK swap:**
- New MTK: 110
- New sUSDC: ~181.8
- k ≈ 20,000 ✅ (slightly higher due to fee!)

**Price impact calculation:**
```
Original price: 200/100 = 2 sUSDC per MTK
New price: 181.8/110 = 1.65 sUSDC per MTK
Price impact: (2 - 1.65) / 2 = 17.5%
```

## 📊 What to Check

### Pool Statistics Display
- ✅ Reserve MTK shows correctly
- ✅ Reserve sUSDC shows correctly
- ✅ Your Share percentage calculates correctly
- ✅ LP tokens display with proper decimals

### Swap Interface
- ✅ Input accepts numbers
- ✅ Output updates in real-time
- ✅ Exchange rate displays
- ✅ Balance shows correctly (with decimals)
- ✅ Flip button switches tokens

### Liquidity Interface
- ✅ Add liquidity requires both tokens
- ✅ Pool ratio displays when pool exists
- ✅ Approval buttons show when needed
- ✅ Remove liquidity shows expected output
- ✅ Can remove partial liquidity

## 🐛 Common Issues

### "Insufficient liquidity minted"
- **Solution:** Pool is empty - you're the first LP! Your amounts are fine.

### Output shows 0
- **Solution:** Pool might be empty. Add liquidity first.

### Transaction fails
- **Solutions:**
  1. Check you approved tokens
  2. Check you have enough balance
  3. Check pool has enough liquidity for swap
  4. Try smaller amount

### Wrong balances displayed
- **Solutions:**
  1. Refresh the page
  2. Check correct decimals (MTK=18, sUSDC=6)
  3. Verify transactions on local blockchain

## 📸 Screenshots to Take

1. **Pool Statistics** - Showing reserves and your share
2. **Swap Interface** - Before swap (with input amount)
3. **Swap Success** - After swap (updated balances)
4. **Liquidity Panel** - Showing LP tokens
5. **Remove Liquidity** - Showing expected outputs

## ✅ Ready for Testnet!

Once local testing passes, deploy to Lisk Sepolia:

```bash
# Generate wallet
yarn generate

# Get testnet ETH from faucet

# Deploy
yarn deploy --network liskSepolia

# Verify contracts
yarn hardhat-verify --network liskSepolia ...

# Deploy frontend to Vercel
```

## 🎉 Success Criteria

You've successfully built a DEX if:

- ✅ Can add liquidity to empty pool
- ✅ Can swap tokens with automatic pricing
- ✅ Price moves based on trade size (price impact)
- ✅ Can add more liquidity (matches ratio)
- ✅ Multiple users can provide liquidity
- ✅ LP shares calculate correctly
- ✅ Can remove partial liquidity
- ✅ Fees accumulate in pool (k increases)
- ✅ All functions work on testnet
- ✅ UI is responsive and intuitive

**Congratulations!** You've built a production-ready DEX! 🚀

---

Need help? Join [LiskSEA Telegram](https://t.me/LiskSEA) 💬

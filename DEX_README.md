# 💱 Simple DEX - Week 6 Challenge

A decentralized exchange (DEX) built using Automated Market Maker (AMM) mechanics with the constant product formula (x * y = k). This project demonstrates core DeFi concepts including liquidity pools, token swaps, and liquidity provider shares.

## 🎯 Challenge Overview

Build a simplified decentralized exchange with core AMM functionality:
- ✅ SimpleUSDC stablecoin (ERC20 token)
- ✅ SimpleDEX contract with AMM logic
- ✅ Add/remove liquidity functions
- ✅ Token swap function with 0.3% fee
- ✅ Swap interface frontend
- ✅ Liquidity management frontend

## 🏗️ Project Structure

```
packages/
├── hardhat/
│   ├── contracts/
│   │   ├── SimpleDEX.sol        # Main DEX contract (AMM)
│   │   ├── MyToken.sol          # Token A (MTK, 18 decimals)
│   │   └── SimpleUSDC.sol       # Token B (sUSDC, 6 decimals)
│   └── deploy/
│       ├── 00_deploy_your_contract.ts  # Deploy tokens
│       └── 05_deploy_dex.ts            # Deploy DEX
└── nextjs/
    ├── app/
    │   └── dex/
    │       └── page.tsx         # Main DEX page
    └── components/
        └── example-ui/
            ├── SwapPanel.tsx    # Token swap UI
            └── LiquidityPanel.tsx # Liquidity management UI
```

## 🧠 How It Works

### Automated Market Maker (AMM)

The DEX uses the **constant product formula**: `x * y = k`

- `x` = Amount of Token A in pool
- `y` = Amount of Token B in pool  
- `k` = Constant (stays approximately the same)

### Example Swap:

```
Before:
  Pool: 100 MTK × 200 sUSDC = 20,000 (k)
  Price: 1 MTK = 2 sUSDC

User swaps 10 MTK for sUSDC:
  New MTK: 100 + 10 = 110
  New sUSDC must satisfy: 110 × y = 20,000
  y = 181.82 sUSDC
  
  User receives: 200 - 181.82 = 18.18 sUSDC
  Actual price: 1.818 sUSDC per MTK

After:
  Pool: 110 MTK × 181.82 sUSDC ≈ 20,000 (k)
  New price: 1 MTK = 1.65 sUSDC (price moved!)
```

**Key insight:** Large trades move the price more (price impact).

### Liquidity Provision

1. **Add Liquidity:** Deposit both tokens in the pool's ratio
   - First deposit: `liquidity = amountA`
   - Subsequent: `liquidity = (amountA / reserveA) × totalLiquidity`

2. **Earn Fees:** 0.3% fee on every swap stays in pool
   - Increases value of all LP tokens
   - LPs earn proportionally to their share

3. **Remove Liquidity:** Burn LP tokens to withdraw
   - `amountA = (lpAmount / totalLiquidity) × reserveA`
   - `amountB = (lpAmount / totalLiquidity) × reserveB`

## 🚀 Quick Start

### Prerequisites

- Node.js >= v18.17
- Yarn v1 or v2+
- Git

### Installation

1. **Install dependencies:**
   ```bash
   yarn install
   ```

2. **Start local blockchain:**
   ```bash
   yarn chain
   ```

3. **Deploy contracts (new terminal):**
   ```bash
   yarn deploy
   ```

4. **Start frontend (new terminal):**
   ```bash
   yarn start
   ```

5. **Open app:**
   ```
   http://localhost:3000
   ```

## 🧪 Testing Locally

### 1. Get Test Tokens

Go to **Debug Contracts** page (`/debug`):

**Mint MyToken (MTK):**
- Contract: `MyToken`
- Function: `mint`
- Args: `[YOUR_ADDRESS, "1000000000000000000000"]` (1000 tokens)

**Mint SimpleUSDC (sUSDC):**
- Contract: `SimpleUSDC`
- Function: `mint`
- Args: `[YOUR_ADDRESS, "1000000000"]` (1000 USDC, 6 decimals!)

### 2. Add Liquidity

Go to **DEX** page (`/dex`) → **Liquidity** tab:

1. Enter amounts (e.g., `100` MTK and `200` sUSDC)
2. Click **Approve MTK** → confirm transaction
3. Click **Approve sUSDC** → confirm transaction
4. Click **Add Liquidity** → confirm transaction
5. ✅ Check your LP tokens and share %

### 3. Test Swap

Go to **Swap** tab:

1. Enter amount to swap (e.g., `10` MTK)
2. ✅ Verify output amount appears automatically
3. ✅ Verify exchange rate is shown
4. Click **Approve** if needed
5. Click **Swap** → confirm transaction
6. ✅ Verify balances changed

### 4. Remove Liquidity

Go to **Liquidity** tab:

1. In "Remove Liquidity" section, enter LP token amount
2. ✅ Verify expected token outputs shown
3. Click **Remove Liquidity** → confirm
4. ✅ Verify you received both tokens back

## 🌐 Deploy to Lisk Sepolia

### 1. Setup

```bash
# Generate deployer wallet
yarn generate

# Check balance
yarn account
```

### 2. Get Testnet ETH

Visit [Lisk Sepolia Faucet](https://sepolia-blockscout.lisk.com/faucet) and send to your deployer address.

### 3. Deploy Contracts

```bash
yarn deploy --network liskSepolia
```

Save your addresses:
- MyToken: `0x...`
- SimpleUSDC: `0x...`
- SimpleDEX: `0x...`

### 4. Verify Contracts

```bash
yarn hardhat-verify --network liskSepolia --contract contracts/MyToken.sol:MyToken YOUR_MYTOKEN_ADDRESS

yarn hardhat-verify --network liskSepolia --contract contracts/SimpleUSDC.sol:SimpleUSDC YOUR_USDC_ADDRESS

yarn hardhat-verify --network liskSepolia --contract contracts/SimpleDEX.sol:SimpleDEX YOUR_DEX_ADDRESS
```

### 5. Add Initial Liquidity

1. Go to your deployed frontend
2. Mint test tokens
3. Add liquidity (suggested: 100 MTK + 200 sUSDC)
4. Now others can test swaps!

### 6. Deploy Frontend

```bash
yarn build
git add .
git commit -m "feat: add SimpleDEX with swap and liquidity features"
git push origin main
```

Deploy to Vercel:
1. Connect GitHub repository
2. Deploy automatically
3. Test your live DEX!

## 📋 Smart Contract Details

### SimpleDEX.sol

**Key Functions:**

- `addLiquidity(uint256 amountA, uint256 amountB)` - Add liquidity to pool
- `removeLiquidity(uint256 liquidityAmount)` - Remove liquidity from pool
- `swap(address tokenIn, uint256 amountIn)` - Swap tokens
- `getSwapAmount(address tokenIn, uint256 amountIn)` - Calculate swap output (view)
- `getReserves()` - Get current pool state (view)
- `getUserLiquidity(address user)` - Get user's LP position (view)

**State Variables:**

- `reserveA`, `reserveB` - Token reserves in pool
- `totalLiquidity` - Total LP shares
- `liquidity[address]` - LP shares per user
- `FEE_NUMERATOR = 3` - 0.3% fee
- `FEE_DENOMINATOR = 1000`

**Security Features:**

- ✅ ReentrancyGuard on all state-changing functions
- ✅ Immutable token addresses
- ✅ Input validation and require checks
- ✅ Safe math (Solidity 0.8+)

### MyToken.sol

- **Symbol:** MTK
- **Decimals:** 18
- **Initial Supply:** 1,000,000 MTK
- **Features:** Public mint function for testing

### SimpleUSDC.sol

- **Symbol:** sUSDC
- **Decimals:** 6 (matches real USDC)
- **Initial Supply:** 1,000,000 sUSDC
- **Features:** Public mint function for testing

## 💡 Key Concepts Learned

### 1. Constant Product Formula

```solidity
// Before swap: reserveIn × reserveOut = k
// After swap: (reserveIn + amountIn) × (reserveOut - amountOut) = k

// With 0.3% fee:
uint256 amountInWithFee = amountIn × 997; // 99.7% after fee
uint256 numerator = amountInWithFee × reserveOut;
uint256 denominator = (reserveIn × 1000) + amountInWithFee;
amountOut = numerator / denominator;
```

### 2. LP Share Calculation

```solidity
// First deposit:
liquidityMinted = amountA;

// Subsequent deposits:
liquidityMinted = (amountA / reserveA) × totalLiquidity;
```

### 3. Proportional Withdrawal

```solidity
amountA = (liquidityAmount / totalLiquidity) × reserveA;
amountB = (liquidityAmount / totalLiquidity) × reserveB;
```

### 4. Fee Accumulation

The 0.3% fee stays in the pool, increasing value:
- Every swap increases `k` slightly
- LP tokens represent a larger share over time
- LPs earn passive income from trading fees

## ⚠️ Troubleshooting

### "Insufficient liquidity" Error

- Check pool has liquidity (`getReserves()`)
- Don't try to drain entire pool
- Try smaller swap amount

### "Insufficient liquidity minted" Error

- Amounts might be too small
- Check correct decimals (18 for MTK, 6 for sUSDC)

### Approval Not Working

- Wait for transaction confirmation
- Check on Blockscout
- Ensure you have ETH for gas

### Wrong Decimal Precision

- MyToken: 18 decimals → `parseUnits(amount, 18)`
- SimpleUSDC: 6 decimals → `parseUnits(amount, 6)`
- LP tokens: 18 decimals → `parseUnits(amount, 18)`

## 🎓 What You Built

✅ **Automated Market Maker** - Core DEX mechanics without order books

✅ **Liquidity Pools** - User-provided liquidity for trading

✅ **Token Swaps** - Dynamic pricing based on pool ratio

✅ **LP Shares** - Track liquidity provider ownership

✅ **Trading Fees** - 0.3% fee distributed to LPs

✅ **Production-Ready Contract** - Secure, tested, and verified

✅ **Beautiful UI** - Intuitive swap and liquidity interfaces

## 🚀 Going Further

### Advanced Features to Add:

1. **Multiple Token Pairs** - Deploy factory for many pairs
2. **ERC20 LP Tokens** - Make LP shares transferable
3. **Fee Distribution** - Separate fee claiming mechanism
4. **Price Impact Warning** - Show slippage before swap
5. **Slippage Protection** - `minAmountOut` parameter
6. **Router Contract** - Multi-hop swaps (A → B → C)
7. **TWAP Oracle** - Time-weighted average price
8. **Governance Token** - Vote on protocol parameters
9. **Concentrated Liquidity** - Uniswap V3 style ranges
10. **Flash Swaps** - Borrow, use, repay in one transaction

## 📚 Resources

- [Uniswap V2 Whitepaper](https://uniswap.org/whitepaper.pdf)
- [Understanding AMMs](https://docs.uniswap.org/concepts/protocol/introduction)
- [Impermanent Loss Explained](https://academy.binance.com/en/articles/impermanent-loss-explained)
- [LiskSEA Telegram](https://t.me/LiskSEA) - Get help from the community!

## 📝 Submission Checklist

- [ ] Contracts deployed to Lisk Sepolia
- [ ] Contracts verified on Blockscout
- [ ] Initial liquidity added to pool
- [ ] Frontend deployed to Vercel
- [ ] Test swap transaction completed
- [ ] Test add/remove liquidity completed
- [ ] Screenshot of DEX with pool stats
- [ ] GitHub repository link ready
- [ ] Transaction links saved

Submit at: [Week 6 Submission Portal](#)

## 🎉 Congratulations!

You've built a fully functional DEX using the same mechanics as Uniswap, PancakeSwap, and other major DeFi protocols!

**Next Steps:**
- Explore advanced features
- Deploy multiple token pairs
- Build a router contract
- Create your own DeFi protocol!

Keep building! 🚀

---

Built with ❤️ using [Scaffold-Lisk](https://github.com/LiskHQ/scaffold-lisk)

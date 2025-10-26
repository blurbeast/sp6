# 🏗️ SimpleDEX Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                        │
├─────────────────────────────────────────────────────────────┤
│  DEX Page (/dex)                                            │
│  ├── SwapPanel                                              │
│  │   ├── Token input/output                                │
│  │   ├── Real-time quotes                                  │
│  │   └── Exchange rate display                             │
│  └── LiquidityPanel                                         │
│      ├── Pool statistics                                    │
│      ├── Add liquidity form                                │
│      └── Remove liquidity form                             │
└─────────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────────┐
│                      SMART CONTRACTS                         │
├─────────────────────────────────────────────────────────────┤
│  SimpleDEX                                                   │
│  ├── State Variables                                        │
│  │   ├── tokenA, tokenB (immutable)                        │
│  │   ├── reserveA, reserveB                                │
│  │   ├── totalLiquidity                                    │
│  │   └── liquidity[address]                                │
│  ├── Core Functions                                         │
│  │   ├── addLiquidity()                                    │
│  │   ├── removeLiquidity()                                 │
│  │   └── swap()                                            │
│  └── View Functions                                         │
│      ├── getSwapAmount()                                   │
│      ├── getReserves()                                     │
│      └── getUserLiquidity()                                │
├─────────────────────────────────────────────────────────────┤
│  MyToken (ERC20)          SimpleUSDC (ERC20)               │
│  ├── 18 decimals          ├── 6 decimals                   │
│  ├── 1M supply            ├── 1M supply                    │
│  └── mint()               └── mint()                       │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Swap Flow
```
1. User enters amount          [Frontend]
   ↓
2. Get real-time quote         [getSwapAmount() - View]
   ↓
3. Display output amount       [Frontend]
   ↓
4. Check approval              [allowance() - View]
   ↓
5. Approve if needed           [approve() - ERC20]
   ↓
6. Execute swap                [swap() - SimpleDEX]
   ├── Transfer tokens in
   ├── Calculate output (x×y=k)
   ├── Apply 0.3% fee
   ├── Update reserves
   └── Transfer tokens out
   ↓
7. Update UI                   [Frontend]
```

### Add Liquidity Flow
```
1. User enters amounts         [Frontend]
   ↓
2. Check pool ratio            [getReserves() - View]
   ↓
3. Check approvals             [allowance() - View]
   ↓
4. Approve both tokens         [approve() - ERC20]
   ↓
5. Add liquidity               [addLiquidity() - SimpleDEX]
   ├── Transfer tokens A & B
   ├── Calculate LP shares
   │   ├── First: liquidity = amountA
   │   └── Later: proportional
   ├── Mint LP shares
   └── Update reserves
   ↓
6. Update UI                   [Frontend]
```

### Remove Liquidity Flow
```
1. User enters LP amount       [Frontend]
   ↓
2. Calculate expected output   [Frontend calculation]
   ├── amountA = (LP / total) × reserveA
   └── amountB = (LP / total) × reserveB
   ↓
3. Execute removal             [removeLiquidity() - SimpleDEX]
   ├── Burn LP shares
   ├── Update reserves
   └── Transfer tokens back
   ↓
4. Update UI                   [Frontend]
```

## State Management

### Smart Contract State
```solidity
SimpleDEX {
    // Tokens (immutable)
    IERC20 tokenA;        // 0x1234... (MyToken)
    IERC20 tokenB;        // 0x5678... (SimpleUSDC)
    
    // Pool State
    uint256 reserveA;     // e.g., 100 * 10^18 (100 MTK)
    uint256 reserveB;     // e.g., 200 * 10^6 (200 sUSDC)
    uint256 totalLiquidity; // e.g., 100 * 10^18 (100 LP)
    
    // User Positions
    mapping(address => uint256) liquidity;
    // 0xABCD... => 50 * 10^18 (50 LP tokens)
    
    // Constants
    uint256 FEE_NUMERATOR = 3;      // 0.3%
    uint256 FEE_DENOMINATOR = 1000; // = 3/1000
}
```

### Frontend State (React)
```typescript
SwapPanel {
    // User Input
    inputAmount: string           // "10"
    outputAmount: string          // "18.182"
    isTokenAInput: boolean        // true = MTK→sUSDC
    
    // Approval Status
    isApprovedA: boolean          // true/false
    isApprovedB: boolean          // true/false
    
    // Contract Reads (cached)
    tokenAAddress: Address        // 0x1234...
    tokenBAddress: Address        // 0x5678...
    balanceA: BigInt             // 1000 * 10^18
    balanceB: BigInt             // 500 * 10^6
    symbolA: string              // "MTK"
    symbolB: string              // "sUSDC"
}

LiquidityPanel {
    // User Input
    amountA: string              // "100"
    amountB: string              // "200"
    removeAmount: string         // "50"
    
    // Pool Data
    reserveA: BigInt            // 100 * 10^18
    reserveB: BigInt            // 200 * 10^6
    totalLiquidity: BigInt      // 100 * 10^18
    userLiquidity: BigInt       // 50 * 10^18
    userSharePercent: number    // 50.00 (%)
}
```

## Mathematical Operations

### Constant Product Formula
```
x × y = k

Where:
  x = reserveA (Token A in pool)
  y = reserveB (Token B in pool)
  k = constant product

Swap Calculation:
  (reserveA + amountIn) × (reserveB - amountOut) = k
  
  Solving for amountOut:
  amountOut = (amountIn × reserveB) / (reserveA + amountIn)
```

### With Trading Fee
```
Fee: 0.3% = 3/1000

Effective Input:
  amountInWithFee = amountIn × 997 / 1000

Output Calculation:
  numerator = amountInWithFee × reserveOut
  denominator = (reserveIn × 1000) + amountInWithFee
  amountOut = numerator / denominator

Example:
  Swap 10 MTK (input)
  Pool: 100 MTK × 200 sUSDC
  
  amountInWithFee = 10 × 997 = 9,970
  numerator = 9,970 × 200 = 1,994,000
  denominator = (100 × 1000) + 9,970 = 109,970
  amountOut = 1,994,000 / 109,970 = 18.13 sUSDC
```

### LP Share Calculation
```
First Deposit (pool empty):
  liquidityMinted = amountA
  
  Example:
    Deposit: 100 MTK + 200 sUSDC
    LP minted: 100

Subsequent Deposits:
  liquidityMinted = min(
    (amountA / reserveA) × totalLiquidity,
    (amountB / reserveB) × totalLiquidity
  )
  
  Example:
    Pool: 100 MTK, 200 sUSDC, 100 LP
    Deposit: 10 MTK + 20 sUSDC
    
    liquidityA = (10 / 100) × 100 = 10 LP
    liquidityB = (20 / 200) × 100 = 10 LP
    liquidityMinted = min(10, 10) = 10 LP
    
    New state: 110 MTK, 220 sUSDC, 110 LP
```

### Withdrawal Calculation
```
Proportional Withdrawal:
  amountA = (liquidityAmount / totalLiquidity) × reserveA
  amountB = (liquidityAmount / totalLiquidity) × reserveB

Example:
  Pool: 110 MTK, 220 sUSDC, 110 LP
  User owns: 10 LP (9.09% share)
  
  Withdraw 10 LP:
    amountA = (10 / 110) × 110 = 10 MTK
    amountB = (10 / 110) × 220 = 20 sUSDC
  
  New pool: 100 MTK, 200 sUSDC, 100 LP
```

## Security Architecture

### Contract Security
```
SimpleDEX
├── ReentrancyGuard
│   └── Prevents reentrancy attacks
├── Input Validation
│   ├── require(amount > 0)
│   ├── require(sufficient balance)
│   └── require(sufficient liquidity)
├── Safe Math
│   └── Solidity 0.8+ (overflow protection)
└── Immutable Tokens
    └── Token addresses can't change
```

### Frontend Security
```
Frontend
├── Wallet Connection
│   └── wagmi + RainbowKit (secure)
├── Transaction Signing
│   └── User confirms all transactions
├── Input Validation
│   ├── Check non-zero amounts
│   ├── Check sufficient balance
│   └── Validate decimal precision
└── Error Handling
    └── Try-catch on all contract calls
```

## Performance Optimizations

### Smart Contract
```solidity
// Gas Optimizations
- Use immutable for token addresses
- Pack state variables efficiently
- Minimize storage operations
- Use view functions for reads

// Example: Efficient reserve update
reserveA += amountIn;   // Single SSTORE
reserveB -= amountOut;  // Single SSTORE
```

### Frontend
```typescript
// React Optimizations
- useScaffoldContractRead (auto-caching)
- Debounce input changes
- Memoize calculations
- Lazy load components

// Example: Real-time quotes
const { data: quote } = useScaffoldContractRead({
  contractName: "SimpleDEX",
  functionName: "getSwapAmount",
  args: [tokenIn, amountIn],
  watch: true,  // Auto-refresh
});
```

## Error Handling

### Smart Contract Errors
```solidity
// SimpleDEX.sol
require(amountA > 0 && amountB > 0, "Amounts must be greater than 0");
require(liquidity[msg.sender] >= amount, "Insufficient liquidity");
require(amountOut > 0, "Insufficient output amount");
require(amountOut < reserveOut, "Insufficient liquidity");
```

### Frontend Error Handling
```typescript
// SwapPanel.tsx
try {
  await executeSwap();
  notification.success("Swap successful!");
} catch (error) {
  console.error("Swap failed:", error);
  notification.error("Swap failed");
}
```

## Testing Strategy

### Unit Tests (Contract)
```javascript
describe("SimpleDEX", () => {
  it("Should initialize empty pool")
  it("Should add first liquidity")
  it("Should add subsequent liquidity")
  it("Should calculate swap amount correctly")
  it("Should execute swap with fee")
  it("Should remove liquidity proportionally")
  it("Should prevent reentrancy")
});
```

### Integration Tests (Frontend)
```
1. Connect wallet
2. Mint test tokens
3. Approve tokens
4. Add liquidity
5. Verify LP tokens
6. Execute swap
7. Verify balances changed
8. Remove liquidity
9. Verify received tokens
```

## Deployment Pipeline

```
Development
  ↓
Local Testing (yarn chain)
  ↓
Deploy to Testnet (Lisk Sepolia)
  ↓
Verify Contracts (Blockscout)
  ↓
Add Initial Liquidity
  ↓
Frontend Testing
  ↓
Deploy Frontend (Vercel)
  ↓
Public Testing
  ↓
Production (Mainnet)
```

## Monitoring & Analytics

### On-Chain Data
```
Track:
- Total Value Locked (TVL)
- Daily trading volume
- Number of LPs
- Trading fees collected
- Price movements
- Liquidity depth
```

### User Metrics
```
Track:
- Unique users
- Transactions per day
- Average trade size
- Average LP position
- User retention
```

---

This architecture powers a production-ready DEX! 🚀

# 📋 SimpleDEX Quick Reference

## Commands

### Development
```bash
yarn install              # Install dependencies
yarn chain               # Start local blockchain
yarn deploy              # Deploy contracts locally
yarn deploy --reset      # Force redeploy
yarn start               # Start frontend
```

### Testing
```bash
yarn test                # Run contract tests
yarn hardhat:test        # Alternative test command
```

### Deployment
```bash
yarn generate            # Generate deployer wallet
yarn account            # Check deployer balance
yarn deploy --network liskSepolia  # Deploy to testnet
```

### Verification
```bash
yarn hardhat-verify --network liskSepolia \
  --contract contracts/SimpleDEX.sol:SimpleDEX \
  CONTRACT_ADDRESS
```

## Contract Functions

### SimpleDEX

#### State-Changing Functions
```solidity
addLiquidity(uint256 amountA, uint256 amountB)
  → returns (uint256 liquidityMinted)
  
removeLiquidity(uint256 liquidityAmount)
  → returns (uint256 amountA, uint256 amountB)
  
swap(address tokenIn, uint256 amountIn)
  → returns (uint256 amountOut)
```

#### View Functions
```solidity
getSwapAmount(address tokenIn, uint256 amountIn)
  → returns (uint256 amountOut)
  
getReserves()
  → returns (uint256 reserveA, uint256 reserveB, uint256 totalLiquidity)
  
getUserLiquidity(address user)
  → returns (uint256 liquidityAmount, uint256 sharePercentage)
  
tokenA() → returns (address)
tokenB() → returns (address)
```

### MyToken / SimpleUSDC

```solidity
mint(address to, uint256 amount)  # Testing only!
balanceOf(address account) → returns (uint256)
approve(address spender, uint256 amount) → returns (bool)
allowance(address owner, address spender) → returns (uint256)
transfer(address to, uint256 amount) → returns (bool)
symbol() → returns (string)
decimals() → returns (uint8)
```

## Decimal Precision

| Token      | Decimals | Example Amount | Wei Value                |
|------------|----------|----------------|--------------------------|
| MyToken    | 18       | 1.0 MTK        | 1000000000000000000      |
| MyToken    | 18       | 100 MTK        | 100000000000000000000    |
| SimpleUSDC | 6        | 1.0 sUSDC      | 1000000                  |
| SimpleUSDC | 6        | 100 sUSDC      | 100000000                |
| LP Tokens  | 18       | 1.0 LP         | 1000000000000000000      |

## Frontend Hooks

### useScaffoldContractRead
```typescript
const { data, refetch } = useScaffoldContractRead({
  contractName: "SimpleDEX",
  functionName: "getReserves",
  args: [],
  watch: true,  // Auto-refresh
});
```

### useScaffoldContractWrite
```typescript
const { writeAsync } = useScaffoldContractWrite({
  contractName: "SimpleDEX",
  functionName: "swap",
  args: [tokenAddress, amountIn],
});

await writeAsync();
```

## Common Calculations

### Format Units (BigInt → String)
```typescript
import { formatUnits } from "viem";

// MyToken (18 decimals)
const formatted = formatUnits(1000000000000000000n, 18);
// Result: "1.0"

// SimpleUSDC (6 decimals)
const formatted = formatUnits(1000000n, 6);
// Result: "1.0"
```

### Parse Units (String → BigInt)
```typescript
import { parseUnits } from "viem";

// MyToken (18 decimals)
const amount = parseUnits("100", 18);
// Result: 100000000000000000000n

// SimpleUSDC (6 decimals)
const amount = parseUnits("100", 6);
// Result: 100000000n
```

### Calculate Price
```typescript
// Price of Token A in terms of Token B
const price = reserveB / reserveA;

// Example:
// Pool: 100 MTK × 200 sUSDC
// Price: 200 / 100 = 2 sUSDC per MTK
```

### Calculate Price Impact
```typescript
const oldPrice = reserveOut / reserveIn;
const newPrice = (reserveOut - amountOut) / (reserveIn + amountIn);
const priceImpact = ((oldPrice - newPrice) / oldPrice) * 100;

// Example:
// Before: 200/100 = 2.0 sUSDC per MTK
// After: 181.8/110 = 1.65 sUSDC per MTK
// Impact: (2.0 - 1.65) / 2.0 = 17.5%
```

### Calculate User Share
```typescript
const sharePercent = (userLiquidity / totalLiquidity) * 100;

// Example:
// User: 10 LP tokens
// Total: 110 LP tokens
// Share: 10/110 = 9.09%
```

## Error Messages

### Smart Contract Errors
| Error Message                  | Cause                           | Solution                    |
|--------------------------------|---------------------------------|-----------------------------|
| "Amounts must be greater than 0" | Zero input amount             | Enter non-zero amount       |
| "Insufficient liquidity"       | Not enough LP tokens            | Check your LP balance       |
| "Insufficient output amount"   | Swap output is zero             | Increase input amount       |
| "Insufficient liquidity minted"| Amounts too small               | Use larger amounts          |
| "Invalid token"                | Wrong token address             | Use tokenA or tokenB only   |

### Frontend Errors
| Error Message           | Cause                    | Solution                       |
|-------------------------|--------------------------|--------------------------------|
| "Approval failed"       | Transaction rejected     | Check wallet & try again       |
| "Swap failed"           | Insufficient balance     | Check token balances           |
| "Enter valid amount"    | Invalid input            | Enter positive number          |
| "Connect wallet"        | No wallet connected      | Connect wallet first           |

## Gas Estimates (Lisk Sepolia)

| Operation           | Gas Used | Approx. Cost (at 0.1 gwei) |
|---------------------|----------|----------------------------|
| Mint tokens         | ~50,000  | 0.005 ETH                  |
| Approve             | ~45,000  | 0.0045 ETH                 |
| Add liquidity       | ~120,000 | 0.012 ETH                  |
| Swap                | ~90,000  | 0.009 ETH                  |
| Remove liquidity    | ~100,000 | 0.010 ETH                  |

## URLs & Resources

### Local Development
- Frontend: http://localhost:3000
- DEX Page: http://localhost:3000/dex
- Debug Page: http://localhost:3000/debug

### Lisk Sepolia Testnet
- Faucet: https://sepolia-blockscout.lisk.com/faucet
- Explorer: https://sepolia-blockscout.lisk.com
- RPC: https://rpc.sepolia-api.lisk.com

### Documentation
- Uniswap V2: https://docs.uniswap.org/contracts/v2
- Scaffold-Lisk: https://github.com/LiskHQ/scaffold-lisk
- Viem Docs: https://viem.sh

### Community
- Telegram: https://t.me/LiskSEA
- Discord: [Link]
- Twitter: #LiskSEA

## Testing Checklist

### Local Testing
- [ ] Deploy contracts
- [ ] Mint test tokens
- [ ] Approve tokens
- [ ] Add liquidity
- [ ] Verify LP tokens
- [ ] Swap tokens
- [ ] Check balances
- [ ] Remove liquidity
- [ ] Test with 2nd account

### Testnet Testing
- [ ] Deploy to Lisk Sepolia
- [ ] Verify contracts
- [ ] Add initial liquidity
- [ ] Test all functions
- [ ] Deploy frontend
- [ ] Test live site

## Troubleshooting

### "Transaction will fail"
1. Check token approvals
2. Verify sufficient balance
3. Ensure pool has liquidity
4. Try smaller amount

### "Insufficient liquidity minted"
1. Check amounts are non-zero
2. Verify correct decimals
3. Try larger amounts

### Balances show wrong
1. Refresh page
2. Check decimals (18 vs 6)
3. Clear cache

### Can't connect wallet
1. Ensure wallet is installed
2. Check network (Lisk Sepolia)
3. Try different wallet

## Environment Variables

### .env
```bash
# Deployer account (from yarn generate)
DEPLOYER_PRIVATE_KEY=0x...

# RPC URLs (optional, has defaults)
LISK_SEPOLIA_RPC_URL=https://rpc.sepolia-api.lisk.com

# Blockscout (optional, has defaults)
BLOCKSCOUT_API_KEY=...
```

## Best Practices

### Security
✅ Never commit private keys  
✅ Use `.env.local` for secrets  
✅ Verify contracts after deployment  
✅ Test thoroughly before mainnet  
✅ Use hardware wallet for large amounts  

### Development
✅ Run tests frequently  
✅ Check gas costs  
✅ Handle all errors  
✅ Validate user input  
✅ Use TypeScript  

### UX
✅ Show loading states  
✅ Display clear errors  
✅ Provide helpful messages  
✅ Format numbers nicely  
✅ Mobile-responsive design  

## Math Formulas

### Constant Product
```
k = x × y
x = reserveA
y = reserveB
```

### Swap Output
```
amountOut = (amountIn × 997 × reserveOut) / (reserveIn × 1000 + amountIn × 997)
```

### LP Tokens (First)
```
liquidityMinted = amountA
```

### LP Tokens (Subsequent)
```
liquidityMinted = min(
  (amountA / reserveA) × totalLiquidity,
  (amountB / reserveB) × totalLiquidity
)
```

### Withdrawal
```
amountA = (liquidityAmount / totalLiquidity) × reserveA
amountB = (liquidityAmount / totalLiquidity) × reserveB
```

## Quick Examples

### Mint 1000 MTK
```
Function: mint
to: YOUR_ADDRESS
amount: 1000000000000000000000
```

### Mint 1000 sUSDC
```
Function: mint
to: YOUR_ADDRESS
amount: 1000000000
```

### Add Liquidity (100 MTK + 200 sUSDC)
```
Function: addLiquidity
amountA: 100000000000000000000
amountB: 200000000
```

### Swap 10 MTK for sUSDC
```
Function: swap
tokenIn: [MyToken Address]
amountIn: 10000000000000000000
```

### Remove 50 LP Tokens
```
Function: removeLiquidity
liquidityAmount: 50000000000000000000
```

---

Keep this guide handy while building! 📚

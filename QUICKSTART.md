# Quick Start Guide

## Play the Game (No Setup Required)

1. Open `frontend/index.html` in your browser
2. Connect your MetaMask/Rabby wallet
3. Switch to Arc Testnet (Chain ID: 5042002)
4. Get testnet USDC from [faucet](https://faucet.circle.com)
5. Play

## Deploy Your Own Instance

### 1. Setup Environment

Create `.env` file:
```
ARC_TESTNET_RPC_URL="https://rpc.testnet.arc.network"
PRIVATE_KEY="your_private_key_here"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Deploy Contracts

```bash
npx hardhat run scripts/deploy.js --network arcTestnet
```

### 4. Update Frontend

Edit `frontend/app.js`:
```javascript
const CONTRACT_ADDRESS = '0xYourDeployedContractAddress';
```

### 5. Run Local Server

```bash
cd frontend
python -m http.server 8000
```

Open http://localhost:8000

## Update Contract Parameters

### Change Minimum Bet

```bash
node update-contract.js 0xYourContractAddress
```

### Change Multipliers

```bash
node update-multipliers.js 0xYourContractAddress
```

## Useful Links

- [Arc Testnet Docs](https://docs.arc.network)
- [Arc Explorer](https://testnet.arcscan.app)
- [Get Testnet USDC](https://faucet.circle.com)

## Need Help?

Open an issue on GitHub or check the full README.md

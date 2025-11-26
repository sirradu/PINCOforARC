# Plinko Game on Arc Testnet

A decentralized Plinko game built on Arc Testnet blockchain with realistic physics, provably fair mechanics, and ARCP token rewards.

## Features

- Realistic Physics - Ball drops with gravity, friction, and collision detection
- Provably Fair - Verifiable random number generation using blockchain
- Dual Token System - Bet in USDC, win in ARCP tokens
- Autoplay Mode - Automated gameplay for multiple rounds
- Player Statistics - Track your games, wins, and profits
- Modern UI - Minimalist dark theme with animations
- Sound Effects - Dynamic audio feedback for gameplay

## Smart Contracts

### Plinko.sol
Main game contract with:
- 16 slots with multipliers from 0.5x to 5x
- Minimum bet: 0.001 USDC
- Maximum bet: 10 USDC
- House edge: 2%
- Player statistics tracking
- Provably fair random generation

### ARCPToken.sol
ERC-20 reward token for payouts

## Deployed Contracts

- **Plinko Contract**: `0x9e3318022Fe32D508F49c5A5479523D8406E3939`
- **ARCP Token**: Fetched automatically from contract
- **Network**: Arc Testnet (Chain ID: 5042002)
- **RPC URL**: https://rpc.testnet.arc.network
- **Explorer**: https://testnet.arcscan.app

## Getting Started

### Prerequisites

- MetaMask or Rabby wallet
- Arc Testnet USDC (get from [faucet](https://faucet.circle.com))

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/plinko-arc.git
cd plinko-arc
```

2. Install dependencies:
```bash
npm install
```

3. Start local server:
```bash
cd frontend
python -m http.server 8000
```

4. Open browser:
```
http://localhost:8000
```

### Playing the Game

1. Connect your wallet (MetaMask/Rabby)
2. Make sure you're on Arc Testnet
3. Enter bet amount (0.001 - 10 USDC)
4. Click "Play" and watch the ball drop
5. Win ARCP tokens based on which slot the ball lands in

## Development

### Project Structure

```
plinko-arc/
├── src/                    # Smart contracts
│   ├── Plinko.sol         # Main game contract
│   └── ARCPToken.sol      # Reward token
├── frontend/              # Web interface
│   ├── index.html        # HTML structure
│   ├── style.css         # Styling
│   └── app.js            # Game logic & Web3
├── scripts/              # Deployment scripts
├── test/                 # Contract tests
└── README.md            # This file
```

### Compile Contracts

```bash
npx hardhat compile
```

### Deploy Contracts

```bash
npx hardhat run scripts/deploy.js --network arcTestnet
```

### Update Contract Parameters

Change minimum bet (owner only):
```bash
node update-contract.js <CONTRACT_ADDRESS>
```

Change multipliers (owner only):
```bash
node update-multipliers.js <CONTRACT_ADDRESS>
```

## Game Mechanics

### Multipliers (16 slots)

| Slot | Multiplier | Slot | Multiplier |
|------|-----------|------|-----------|
| 0    | 0.5x      | 8    | 5.0x      |
| 1    | 0.8x      | 9    | 3.0x      |
| 2    | 1.0x      | 10   | 2.0x      |
| 3    | 1.2x      | 11   | 1.5x      |
| 4    | 1.5x      | 12   | 1.2x      |
| 5    | 2.0x      | 13   | 1.0x      |
| 6    | 3.0x      | 14   | 0.8x      |
| 7    | 5.0x      | 15   | 0.5x      |

### Physics Parameters

- **Gravity**: 0.5
- **Bounce**: 0.7 (70% energy retained)
- **Friction**: 0.99 (1% energy loss per frame)
- **Pegs**: 12 rows, 13 columns (alternating)

### Provably Fair

Each game generates a unique seed from:
- Block timestamp
- Block prevrandao
- Player address
- Player's custom seed
- Contract balance

Players can verify results using the `verifyGame()` function.

## Security

- Owner-only administrative functions
- Bet limits enforced
- Balance checks before payouts
- Reentrancy protection
- Provably fair random generation

## License

MIT License - see LICENSE file

## Links

- [Arc Testnet Docs](https://docs.arc.network)
- [Arc Testnet Explorer](https://testnet.arcscan.app)
- [Arc Testnet Faucet](https://faucet.circle.com)

## Support

For issues or questions, please open an issue on GitHub.

---

Built on Arc Testnet

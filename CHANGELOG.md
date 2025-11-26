# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2025-11-26

### Added
- Initial release of Plinko game on Arc Testnet
- Realistic ball physics with gravity, friction, and collision detection
- Provably fair random number generation
- Dual token system (USDC bets, ARCP rewards)
- Autoplay mode for multiple games
- Player statistics tracking
- Sound effects and confetti animations
- Minimalist dark theme UI
- 16 slots with multipliers from 0.5x to 5x
- Minimum bet: 0.001 USDC
- Maximum bet: 10 USDC
- House edge: 2%

### Features
- **Smart Contracts**
  - Plinko.sol: Main game logic
  - ARCPToken.sol: ERC-20 reward token
  
- **Frontend**
  - Canvas-based Plinko board
  - Real-time physics simulation
  - Web3 wallet integration
  - Game history tracking
  - Multiplier display
  
- **Admin Functions**
  - Update bet limits
  - Update multipliers
  - Withdraw funds
  - Deposit USDC/ARCP

### Security
- Owner-only administrative functions
- Bet limit enforcement
- Balance checks before payouts
- Provably fair verification

## Future Enhancements

- Mobile responsive design
- Multiple difficulty levels
- Leaderboard system
- NFT rewards for big wins
- Social features (share wins)
- Tournament mode

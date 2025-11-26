# Contributing to Plinko Arc

Thank you for your interest in contributing to Plinko Arc!

## Development Setup

1. Fork the repository
2. Clone your fork:
```bash
git clone https://github.com/yourusername/plinko-arc.git
cd plinko-arc
```

3. Install dependencies:
```bash
npm install
```

4. Create `.env` file:
```
ARC_TESTNET_RPC_URL="https://rpc.testnet.arc.network"
PRIVATE_KEY="your_private_key_here"
```

## Making Changes

1. Create a new branch:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes
3. Test your changes locally
4. Commit with clear messages:
```bash
git commit -m "Add: description of your changes"
```

5. Push to your fork:
```bash
git push origin feature/your-feature-name
```

6. Open a Pull Request

## Code Style

- Use clear, descriptive variable names
- Comment complex logic
- Follow existing code formatting
- Test all changes before submitting

## Testing

Run tests before submitting:
```bash
npx hardhat test
```

## Questions?

Open an issue for any questions or concerns.

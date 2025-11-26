// Script to update contract parameters without redeployment
const { ethers } = require('ethers');
require('dotenv').config();

const PLINKO_ABI = [
    "function setBetLimits(uint256 _minBet, uint256 _maxBet) external",
    "function setMultipliers(uint256[16] memory _multipliers) external",
    "function minBet() external view returns (uint256)",
    "function maxBet() external view returns (uint256)",
    "function getMultipliers() external view returns (uint256[16])",
    "function owner() external view returns (address)"
];

async function main() {
    // Contract address (replace with yours)
    const PLINKO_ADDRESS = process.argv[2];
    
    if (!PLINKO_ADDRESS) {
        console.log('Error: Specify contract address');
        console.log('Usage: node update-contract.js 0xYourContractAddress');
        process.exit(1);
    }

    console.log('Updating Plinko contract parameters...\n');

    // Connect
    const provider = new ethers.JsonRpcProvider(process.env.ARC_TESTNET_RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const contract = new ethers.Contract(PLINKO_ADDRESS, PLINKO_ABI, wallet);

    console.log('Your address:', wallet.address);
    console.log('Contract address:', PLINKO_ADDRESS);
    
    // Check owner
    const owner = await contract.owner();
    console.log('Contract owner:', owner);
    
    if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
        console.log('Error: You are not the contract owner');
        process.exit(1);
    }

    // Show current parameters
    console.log('\nCurrent parameters:');
    const minBet = await contract.minBet();
    const maxBet = await contract.maxBet();
    const multipliers = await contract.getMultipliers();
    
    console.log('   Min Bet:', ethers.formatEther(minBet), 'USDC');
    console.log('   Max Bet:', ethers.formatEther(maxBet), 'USDC');
    console.log('   Multipliers:', multipliers.map(m => m.toString()).join(', '));

    // Update minimum bet to 0.001
    console.log('\nUpdating minimum bet to 0.001 USDC...');
    const newMinBet = ethers.parseEther('0.001');
    const tx = await contract.setBetLimits(newMinBet, maxBet);
    console.log('Waiting for transaction confirmation...');
    await tx.wait();
    console.log('Transaction confirmed:', tx.hash);

    // Verify update
    const updatedMinBet = await contract.minBet();
    console.log('\nNew minimum bet:', ethers.formatEther(updatedMinBet), 'USDC');
    console.log('Done! Players can now bet from 0.001 USDC');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Ошибка:', error.message);
        process.exit(1);
    });

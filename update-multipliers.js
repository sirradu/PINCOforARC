// Script to update multipliers
const { ethers } = require('ethers');
require('dotenv').config();

const PLINKO_ABI = [
    "function setMultipliers(uint256[16] memory _multipliers) external",
    "function getMultipliers() external view returns (uint256[16])",
    "function owner() external view returns (address)"
];

async function main() {
    const PLINKO_ADDRESS = process.argv[2];
    
    if (!PLINKO_ADDRESS) {
        console.log('Error: Specify contract address');
        console.log('Usage: node update-multipliers.js 0xYourContractAddress');
        process.exit(1);
    }

    // New multipliers (you can change these)
    const newMultipliers = [
        50,   // 0.5x
        80,   // 0.8x
        100,  // 1.0x
        120,  // 1.2x
        150,  // 1.5x
        200,  // 2.0x
        300,  // 3.0x
        500,  // 5.0x
        500,  // 5.0x
        300,  // 3.0x
        200,  // 2.0x
        150,  // 1.5x
        120,  // 1.2x
        100,  // 1.0x
        80,   // 0.8x
        50    // 0.5x
    ];

    console.log('Updating Plinko multipliers...\n');

    const provider = new ethers.JsonRpcProvider(process.env.ARC_TESTNET_RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const contract = new ethers.Contract(PLINKO_ADDRESS, PLINKO_ABI, wallet);

    console.log('Your address:', wallet.address);
    console.log('Contract address:', PLINKO_ADDRESS);
    
    const owner = await contract.owner();
    if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
        console.log('Error: You are not the contract owner');
        process.exit(1);
    }

    // Show current multipliers
    const currentMultipliers = await contract.getMultipliers();
    console.log('\nCurrent multipliers:');
    console.log('   ', currentMultipliers.map(m => m.toString() + '%').join(', '));

    console.log('\nNew multipliers:');
    console.log('   ', newMultipliers.map(m => m + '%').join(', '));

    // Update
    console.log('\nUpdating multipliers...');
    const tx = await contract.setMultipliers(newMultipliers);
    console.log('Waiting for confirmation...');
    await tx.wait();
    console.log('Transaction confirmed:', tx.hash);

    console.log('\nMultipliers updated!');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Ошибка:', error.message);
        process.exit(1);
    });

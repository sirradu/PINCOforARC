const hre = require("hardhat");

async function main() {
  console.log("Deploying Plinko with ARCP token to Arc Testnet...");

  // Deploy ARCP Token
  console.log("\nDeploying ARCP Token...");
  const ARCPToken = await hre.ethers.getContractFactory("ARCPToken");
  const arcpToken = await ARCPToken.deploy(1000000); // 1 million tokens
  await arcpToken.waitForDeployment();
  const arcpAddress = await arcpToken.getAddress();
  console.log("ARCP Token deployed to:", arcpAddress);

  // Deploy Plinko
  console.log("\nDeploying Plinko Contract...");
  const Plinko = await hre.ethers.getContractFactory("Plinko");
  const plinko = await Plinko.deploy(arcpAddress);
  await plinko.waitForDeployment();
  const plinkoAddress = await plinko.getAddress();
  console.log("Plinko Contract deployed to:", plinkoAddress);

  // Transfer ARCP tokens to Plinko contract
  console.log("\nTransferring ARCP tokens to Plinko contract...");
  const transferAmount = hre.ethers.parseEther("100000");
  const transferTx = await arcpToken.transfer(plinkoAddress, transferAmount);
  await transferTx.wait();
  console.log("Transferred 100,000 ARCP tokens to Plinko contract");

  console.log("\nDeployment complete!");
  console.log("\nSave these addresses:");
  console.log("   ARCP Token:", arcpAddress);
  console.log("   Plinko Contract:", plinkoAddress);
  console.log("\nNext steps:");
  console.log("   1. Update CONTRACT_ADDRESS in frontend/app.js");
  console.log("   2. Fund the contract with USDC using deposit()");
  console.log("   3. Open frontend/index.html in browser");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

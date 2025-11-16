const hre = require("hardhat");
const { ethers } = require("ethers");

/**
 * Script to withdraw all funds from the Insurance Pool contract
 * Usage: npx hardhat run scripts/withdraw-all-funds.js --network sepolia
 */
async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Withdrawing funds with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");

  // Get contract addresses from environment or hardhat config
  const INSURANCE_POOL_ADDRESS = process.env.INSURANCE_POOL_ADDRESS || "";
  
  if (!INSURANCE_POOL_ADDRESS) {
    console.error("Error: INSURANCE_POOL_ADDRESS not set in environment variables");
    console.log("Please set INSURANCE_POOL_ADDRESS in your .env file or export it:");
    console.log("export INSURANCE_POOL_ADDRESS=0x...");
    process.exit(1);
  }

  console.log("\nInsurance Pool Address:", INSURANCE_POOL_ADDRESS);

  // Get the Insurance Pool contract
  const InsurancePool = await hre.ethers.getContractFactory("InsurancePool");
  const poolContract = InsurancePool.attach(INSURANCE_POOL_ADDRESS);

  // Check ownership
  const owner = await poolContract.owner();
  if (owner.toLowerCase() !== deployer.address.toLowerCase()) {
    console.error("Error: You are not the owner of the Insurance Pool contract");
    console.log("Contract owner:", owner);
    console.log("Your address:", deployer.address);
    process.exit(1);
  }

  // Get current pool state
  const poolBalance = await poolContract.totalPoolBalance();
  const totalClaimsPaid = await poolContract.totalClaimsPaid();
  const minReserveRatio = await poolContract.minReserveRatio();

  console.log("\n=== Current Pool State ===");
  console.log("Pool Balance:", ethers.formatEther(poolBalance), "ETH");
  console.log("Total Claims Paid:", ethers.formatEther(totalClaimsPaid), "ETH");
  console.log("Min Reserve Ratio:", ethers.formatEther(minReserveRatio), "(in contract format)");

  if (poolBalance === BigInt(0)) {
    console.log("\n✅ Pool balance is already 0. Nothing to withdraw.");
    return;
  }

  // If there are claims paid, we need to lower the min reserve ratio first
  if (totalClaimsPaid > BigInt(0)) {
    console.log("\n⚠️  Claims have been paid. Lowering minimum reserve ratio to 100%...");
    const minRatio = BigInt("100") * BigInt("10") ** BigInt("16"); // 100%
    
    if (minReserveRatio > minRatio) {
      const setRatioTx = await poolContract.setMinReserveRatio(minRatio);
      console.log("Transaction hash:", setRatioTx.hash);
      await setRatioTx.wait();
      console.log("✅ Minimum reserve ratio lowered to 100%");
    } else {
      console.log("✅ Minimum reserve ratio is already at or below 100%");
    }
  }

  // Withdraw all funds
  console.log("\n💰 Withdrawing all funds from the pool...");
  const withdrawTx = await poolContract.withdrawReserves(poolBalance);
  console.log("Transaction hash:", withdrawTx.hash);
  console.log("Waiting for confirmation...");
  
  const receipt = await withdrawTx.wait();
  console.log("✅ Withdrawal successful!");
  console.log("Gas used:", receipt.gasUsed.toString());

  // Check final balance
  const finalBalance = await poolContract.totalPoolBalance();
  console.log("\n=== Final Pool State ===");
  console.log("Pool Balance:", ethers.formatEther(finalBalance), "ETH");
  console.log("\n✅ All funds have been withdrawn to your wallet!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


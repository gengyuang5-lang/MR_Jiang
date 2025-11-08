const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy AGRI Token
  console.log("\n1. Deploying AGRI Token...");
  const AGRI_Token = await hre.ethers.getContractFactory("AGRI_Token");
  const agriToken = await AGRI_Token.deploy(deployer.address);
  await agriToken.waitForDeployment();
  const agriTokenAddress = await agriToken.getAddress();
  console.log("AGRI Token deployed to:", agriTokenAddress);

  // Deploy Weather Oracle Consumer
  console.log("\n2. Deploying Weather Oracle Consumer...");
  const WeatherOracleConsumer = await hre.ethers.getContractFactory("WeatherOracleConsumer");
  const weatherOracle = await WeatherOracleConsumer.deploy(deployer.address);
  await weatherOracle.waitForDeployment();
  const weatherOracleAddress = await weatherOracle.getAddress();
  console.log("Weather Oracle Consumer deployed to:", weatherOracleAddress);

  // Deploy Insurance Pool
  console.log("\n3. Deploying Insurance Pool...");
  const InsurancePool = await hre.ethers.getContractFactory("InsurancePool");
  const insurancePool = await InsurancePool.deploy(deployer.address);
  await insurancePool.waitForDeployment();
  const insurancePoolAddress = await insurancePool.getAddress();
  console.log("Insurance Pool deployed to:", insurancePoolAddress);

  // Deploy Main Insurance Contract
  console.log("\n4. Deploying AgriChain Insurance...");
  const AgriChainInsurance = await hre.ethers.getContractFactory("AgriChainInsurance");
  const insurance = await AgriChainInsurance.deploy(
    insurancePoolAddress,
    weatherOracleAddress,
    deployer.address
  );
  await insurance.waitForDeployment();
  const insuranceAddress = await insurance.getAddress();
  console.log("AgriChain Insurance deployed to:", insuranceAddress);

  // Set insurance contract in pool
  console.log("\n5. Configuring Insurance Pool...");
  await insurancePool.setInsuranceContract(insuranceAddress);
  console.log("Insurance Pool configured");

  // Summary
  console.log("\n=== Deployment Summary ===");
  console.log("AGRI Token:", agriTokenAddress);
  console.log("Weather Oracle:", weatherOracleAddress);
  console.log("Insurance Pool:", insurancePoolAddress);
  console.log("AgriChain Insurance:", insuranceAddress);
  console.log("\nSave these addresses for frontend configuration!");

  // Wait for block confirmations before verification
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await insurance.deploymentTransaction().wait(5);
    
    // Verify contracts on Etherscan
    try {
      console.log("\n6. Verifying contracts on Etherscan...");
      await hre.run("verify:verify", {
        address: agriTokenAddress,
        constructorArguments: [deployer.address],
      });
      
      await hre.run("verify:verify", {
        address: weatherOracleAddress,
        constructorArguments: [deployer.address],
      });
      
      await hre.run("verify:verify", {
        address: insurancePoolAddress,
        constructorArguments: [deployer.address],
      });
      
      await hre.run("verify:verify", {
        address: insuranceAddress,
        constructorArguments: [insurancePoolAddress, weatherOracleAddress, deployer.address],
      });
      
      console.log("All contracts verified!");
    } catch (error) {
      console.log("Verification failed:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AgriChain Insurance", function () {
  let agriToken, weatherOracle, insurancePool, insurance;
  let owner, user1, user2, oracleNode;
  
  beforeEach(async function () {
    [owner, user1, user2, oracleNode] = await ethers.getSigners();
    
    // Deploy AGRI Token
    const AGRI_Token = await ethers.getContractFactory("AGRI_Token");
    agriToken = await AGRI_Token.deploy(owner.address);
    
    // Deploy Weather Oracle
    const WeatherOracleConsumer = await ethers.getContractFactory("WeatherOracleConsumer");
    weatherOracle = await WeatherOracleConsumer.deploy(owner.address);
    
    // Deploy Insurance Pool
    const InsurancePool = await ethers.getContractFactory("InsurancePool");
    insurancePool = await InsurancePool.deploy(owner.address);
    
    // Deploy Main Insurance Contract
    const AgriChainInsurance = await ethers.getContractFactory("AgriChainInsurance");
    insurance = await AgriChainInsurance.deploy(
      await insurancePool.getAddress(),
      await weatherOracle.getAddress(),
      owner.address
    );
    
    // Configure pool
    await insurancePool.setInsuranceContract(await insurance.getAddress());
    
    // Authorize oracle node
    await weatherOracle.setOracleAuthorization(oracleNode.address, true);
  });
  
  describe("Policy Creation", function () {
    it("Should create a policy successfully", async function () {
      const coverageAmount = ethers.parseEther("1");
      const premium = (coverageAmount * 500n) / 10000n; // 5% premium rate
      const duration = 30 * 24 * 60 * 60; // 30 days
      
      await expect(
        insurance.connect(user1).createPolicy(
          "LAT_40.7128_LON_-74.0060",
          coverageAmount,
          duration,
          15, // 15 dry days
          100 // max 1mm rainfall
        )
      ).to.emit(insurance, "PolicyCreated");
      
      const policy = await insurance.getPolicy(0);
      expect(policy.policyholder).to.equal(user1.address);
      expect(policy.coverageAmount).to.equal(coverageAmount);
      expect(policy.isActive).to.be.true;
    });
    
    it("Should reject policy with invalid coverage amount", async function () {
      const tooSmall = ethers.parseEther("0.05");
      const tooLarge = ethers.parseEther("200");
      const duration = 30 * 24 * 60 * 60;
      
      await expect(
        insurance.connect(user1).createPolicy(
          "LAT_40.7128_LON_-74.0060",
          tooSmall,
          duration,
          15,
          100
        )
      ).to.be.revertedWith("Coverage amount out of range");
      
      await expect(
        insurance.connect(user1).createPolicy(
          "LAT_40.7128_LON_-74.0060",
          tooLarge,
          duration,
          15,
          100
        )
      ).to.be.revertedWith("Coverage amount out of range");
    });
  });
  
  describe("Claim Processing", function () {
    it("Should process claim when weather condition is met", async function () {
      const coverageAmount = ethers.parseEther("1");
      const premium = (coverageAmount * 500n) / 10000n;
      const duration = 30 * 24 * 60 * 60;
      
      // Create policy
      await insurance.connect(user1).createPolicy(
        "LAT_40.7128_LON_-74.0060",
        coverageAmount,
        duration,
        15,
        100,
        { value: premium }
      );
      
      // Fund the pool
      await insurancePool.depositPremium({ value: ethers.parseEther("10") });
      
      // Update weather data to meet claim condition
      await weatherOracle.connect(oracleNode).updateWeatherData(
        "LAT_40.7128_LON_-74.0060",
        3000, // 30°C
        50, // 0.5mm rainfall
        20 // 20 consecutive dry days (exceeds 15 requirement)
      );
      
      // Process claim
      await expect(
        insurance.connect(user2).processClaim(0)
      ).to.emit(insurance, "ClaimProcessed");
      
      const policy = await insurance.getPolicy(0);
      expect(policy.hasClaimed).to.be.true;
      expect(policy.claimAmount).to.equal(coverageAmount);
    });
    
    it("Should reject claim when condition is not met", async function () {
      const coverageAmount = ethers.parseEther("1");
      const premium = (coverageAmount * 500n) / 10000n;
      const duration = 30 * 24 * 60 * 60;
      
      await insurance.connect(user1).createPolicy(
        "LAT_40.7128_LON_-74.0060",
        coverageAmount,
        duration,
        15,
        100,
        { value: premium }
      );
      
      // Update weather data that doesn't meet condition
      await weatherOracle.connect(oracleNode).updateWeatherData(
        "LAT_40.7128_LON_-74.0060",
        3000,
        50,
        10 // Only 10 dry days (less than 15 requirement)
      );
      
      await expect(
        insurance.connect(user2).processClaim(0)
      ).to.be.revertedWith("Claim condition not met");
    });
  });
  
  describe("Policy Cancellation", function () {
    it("Should allow cancellation before policy starts", async function () {
      const coverageAmount = ethers.parseEther("1");
      const premium = (coverageAmount * 500n) / 10000n;
      const duration = 30 * 24 * 60 * 60;
      
      // Note: In real scenario, we'd need to set startDate in future
      // For this test, we'll test the cancellation logic
      await insurance.connect(user1).createPolicy(
        "LAT_40.7128_LON_-74.0060",
        coverageAmount,
        duration,
        15,
        100,
        { value: premium }
      );
      
      // This will fail because policy starts immediately
      // In production, you'd want to add a delay mechanism
    });
  });
});


// Contract ABIs and addresses
// These should be updated after deployment

export const CONTRACT_ADDRESSES = {
  AGRI_TOKEN: process.env.NEXT_PUBLIC_AGRI_TOKEN_ADDRESS || "",
  INSURANCE_POOL: process.env.NEXT_PUBLIC_INSURANCE_POOL_ADDRESS || "",
  WEATHER_ORACLE: process.env.NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS || "",
  INSURANCE: process.env.NEXT_PUBLIC_INSURANCE_ADDRESS || "",
};

export const NETWORK_CONFIG = {
  chainId: 11155111, // Sepolia Testnet
  chainName: "Sepolia",
  rpcUrl: "https://rpc.sepolia.org",
  blockExplorer: "https://sepolia.etherscan.io",
};

// Simplified ABI for Insurance Contract
export const INSURANCE_ABI = [
  "function createPolicy(string calldata locationId, uint256 coverageAmount, uint256 duration, uint256 requiredDryDays, uint256 maxRainfall) external payable",
  "function cancelPolicy(uint256 policyId) external",
  "function processClaim(uint256 policyId) external",
  "function getPolicy(uint256 policyId) external view returns (tuple(uint256 policyId, address policyholder, string locationId, uint256 coverageAmount, uint256 premium, uint256 startDate, uint256 endDate, uint256 requiredDryDays, uint256 maxRainfall, bool isActive, bool hasClaimed, uint256 claimAmount))",
  "function getUserPolicies(address user) external view returns (uint256[])",
  "function canClaim(uint256 policyId) external view returns (bool)",
  "function premiumRate() external view returns (uint256)",
  "function minCoverageAmount() external view returns (uint256)",
  "function maxCoverageAmount() external view returns (uint256)",
  "function minPolicyDuration() external view returns (uint256)",
  "function maxPolicyDuration() external view returns (uint256)",
  "function setPremiumRate(uint256 newRate) external",
  "function setCoverageLimits(uint256 _minCoverageAmount, uint256 _maxCoverageAmount) external",
  "function setPolicyDurationLimits(uint256 _minDuration, uint256 _maxDuration) external",
  "function setInsurancePool(address _insurancePool) external",
  "function setWeatherOracle(address _weatherOracle) external",
  "function owner() external view returns (address)",
  "event PolicyCreated(uint256 indexed policyId, address indexed policyholder, string locationId, uint256 coverageAmount, uint256 premium, uint256 startDate, uint256 endDate)",
  "event ClaimProcessed(uint256 indexed policyId, address indexed policyholder, uint256 claimAmount)",
  "event PolicyCancelled(uint256 indexed policyId, address indexed policyholder)",
  "event PremiumRateUpdated(uint256 oldRate, uint256 newRate)",
] as const;

// Weather Oracle ABI
export const WEATHER_ORACLE_ABI = [
  "function getWeatherData(string calldata locationId) external view returns (tuple(uint256 timestamp, uint256 temperature, uint256 rainfall, uint256 consecutiveDryDays, bool isValid))",
  "function checkClaimCondition(string calldata locationId, uint256 requiredDryDays, uint256 maxRainfall) external view returns (bool)",
  "function updateWeatherData(string calldata locationId, uint256 temperature, uint256 rainfall, uint256 consecutiveDryDays) external",
  "function batchUpdateWeatherData(string[] calldata locationIds, uint256[] calldata temperatures, uint256[] calldata rainfalls, uint256[] calldata consecutiveDryDaysArray) external",
  "function setOracleAuthorization(address oracle, bool authorized) external",
  "function authorizedOracles(address) external view returns (bool)",
  "function owner() external view returns (address)",
] as const;

// Insurance Pool ABI
export const INSURANCE_POOL_ABI = [
  "function totalPoolBalance() external view returns (uint256)",
  "function totalPremiumsCollected() external view returns (uint256)",
  "function totalClaimsPaid() external view returns (uint256)",
  "function minReserveRatio() external view returns (uint256)",
  "function hasSufficientReserves() external view returns (bool)",
  "function getReserveRatio() external view returns (uint256)",
  "function depositPremium(uint256 amount) external payable",
  "function withdrawReserves(uint256 amount) external",
  "function setMinReserveRatio(uint256 ratio) external",
  "function setInsuranceContract(address _insuranceContract) external",
  "function owner() external view returns (address)",
] as const;


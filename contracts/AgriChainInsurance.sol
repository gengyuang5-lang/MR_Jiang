// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./InsurancePool.sol";
import "./WeatherOracleConsumer.sol";

/**
 * @title AgriChainInsurance
 * @dev Main insurance contract that manages policies and automatic claims
 * Implements parametric insurance based on weather conditions
 */
contract AgriChainInsurance is Ownable, ReentrancyGuard {
    // Policy structure
    struct Policy {
        uint256 policyId;
        address policyholder;
        string locationId; // Location identifier for weather data
        uint256 coverageAmount; // Coverage amount in wei
        uint256 premium; // Premium paid in wei
        uint256 startDate; // Policy start timestamp
        uint256 endDate; // Policy end timestamp
        uint256 requiredDryDays; // Required consecutive dry days to trigger claim
        uint256 maxRainfall; // Maximum rainfall (mm * 100) to be considered "dry"
        bool isActive;
        bool hasClaimed;
        uint256 claimAmount; // Amount claimed (if any)
    }
    
    // Policy ID counter
    uint256 private _policyIdCounter;
    
    // Mapping: policyId => Policy
    mapping(uint256 => Policy) public policies;
    
    // Mapping: policyholder => policyIds[]
    mapping(address => uint256[]) public userPolicies;
    
    // Reference to InsurancePool
    InsurancePool public insurancePool;
    
    // Reference to WeatherOracleConsumer
    WeatherOracleConsumer public weatherOracle;
    
    // Premium rate (basis points, e.g., 500 = 5%)
    uint256 public premiumRate = 500; // 5% default
    
    // Minimum coverage amount
    uint256 public minCoverageAmount = 0.1 ether;
    
    // Maximum coverage amount
    uint256 public maxCoverageAmount = 100 ether;
    
    // Minimum policy duration (in seconds, e.g., 30 days)
    uint256 public minPolicyDuration = 30 days;
    
    // Maximum policy duration (in seconds, e.g., 365 days)
    uint256 public maxPolicyDuration = 365 days;
    
    // Events
    event PolicyCreated(
        uint256 indexed policyId,
        address indexed policyholder,
        string locationId,
        uint256 coverageAmount,
        uint256 premium,
        uint256 startDate,
        uint256 endDate
    );
    event PolicyCancelled(uint256 indexed policyId, address indexed policyholder);
    event ClaimProcessed(
        uint256 indexed policyId,
        address indexed policyholder,
        uint256 claimAmount
    );
    event PremiumRateUpdated(uint256 oldRate, uint256 newRate);
    
    constructor(
        address _insurancePool,
        address _weatherOracle,
        address initialOwner
    ) Ownable(initialOwner) {
        require(_insurancePool != address(0), "Invalid pool address");
        require(_weatherOracle != address(0), "Invalid oracle address");
        
        insurancePool = InsurancePool(payable(_insurancePool));
        weatherOracle = WeatherOracleConsumer(_weatherOracle);
    }
    
    /**
     * @dev Create a new insurance policy
     * @param locationId Location identifier for weather monitoring
     * @param coverageAmount Coverage amount in wei
     * @param duration Policy duration in seconds
     * @param requiredDryDays Required consecutive dry days to trigger claim
     * @param maxRainfall Maximum rainfall (mm * 100) to be considered "dry"
     */
    function createPolicy(
        string calldata locationId,
        uint256 coverageAmount,
        uint256 duration,
        uint256 requiredDryDays,
        uint256 maxRainfall
    ) external payable nonReentrant {
        require(bytes(locationId).length > 0, "Invalid location ID");
        require(
            coverageAmount >= minCoverageAmount && 
            coverageAmount <= maxCoverageAmount,
            "Coverage amount out of range"
        );
        require(
            duration >= minPolicyDuration && 
            duration <= maxPolicyDuration,
            "Duration out of range"
        );
        require(requiredDryDays > 0, "Required dry days must be > 0");
        require(maxRainfall >= 0, "Invalid max rainfall");
        
        // Calculate premium (coverageAmount * premiumRate / 10000)
        uint256 premium = (coverageAmount * premiumRate) / 10000;
        require(msg.value >= premium, "Insufficient premium payment");
        
        // Refund excess payment
        if (msg.value > premium) {
            (bool refundSuccess, ) = payable(msg.sender).call{
                value: msg.value - premium
            }("");
            require(refundSuccess, "Refund failed");
        }
        
        // Create policy
        uint256 policyId = _policyIdCounter++;
        uint256 startDate = block.timestamp;
        uint256 endDate = startDate + duration;
        
        policies[policyId] = Policy({
            policyId: policyId,
            policyholder: msg.sender,
            locationId: locationId,
            coverageAmount: coverageAmount,
            premium: premium,
            startDate: startDate,
            endDate: endDate,
            requiredDryDays: requiredDryDays,
            maxRainfall: maxRainfall,
            isActive: true,
            hasClaimed: false,
            claimAmount: 0
        });
        
        userPolicies[msg.sender].push(policyId);
        
        // Deposit premium to pool
        insurancePool.depositPremium{value: premium}(premium);
        
        emit PolicyCreated(
            policyId,
            msg.sender,
            locationId,
            coverageAmount,
            premium,
            startDate,
            endDate
        );
    }
    
    /**
     * @dev Cancel a policy (only before start date or if not claimed)
     * @param policyId Policy ID to cancel
     */
    function cancelPolicy(uint256 policyId) external nonReentrant {
        Policy storage policy = policies[policyId];
        require(policy.policyholder == msg.sender, "Not policyholder");
        require(policy.isActive, "Policy not active");
        require(!policy.hasClaimed, "Cannot cancel after claim");
        require(block.timestamp < policy.startDate, "Policy already started");
        
        policy.isActive = false;
        
        // Refund premium
        (bool success, ) = payable(msg.sender).call{value: policy.premium}("");
        require(success, "Refund failed");
        
        emit PolicyCancelled(policyId, msg.sender);
    }
    
    /**
     * @dev Process a claim automatically based on weather conditions
     * Can be called by anyone (oracle, keeper, or user)
     * @param policyId Policy ID to process claim for
     */
    function processClaim(uint256 policyId) external nonReentrant {
        Policy storage policy = policies[policyId];
        require(policy.isActive, "Policy not active");
        require(!policy.hasClaimed, "Claim already processed");
        require(
            block.timestamp >= policy.startDate && 
            block.timestamp <= policy.endDate,
            "Policy not in active period"
        );
        
        // Check weather condition
        bool conditionMet = weatherOracle.checkClaimCondition(
            policy.locationId,
            policy.requiredDryDays,
            policy.maxRainfall
        );
        
        require(conditionMet, "Claim condition not met");
        
        // Mark as claimed
        policy.hasClaimed = true;
        policy.claimAmount = policy.coverageAmount;
        policy.isActive = false;
        
        // Process payout through pool
        insurancePool.payClaim(payable(policy.policyholder), policy.coverageAmount);
        
        emit ClaimProcessed(policyId, policy.policyholder, policy.coverageAmount);
    }
    
    /**
     * @dev Get policy details
     * @param policyId Policy ID
     * @return Policy struct
     */
    function getPolicy(uint256 policyId) external view returns (Policy memory) {
        return policies[policyId];
    }
    
    /**
     * @dev Get all policy IDs for a user
     * @param user User address
     * @return Array of policy IDs
     */
    function getUserPolicies(address user) external view returns (uint256[] memory) {
        return userPolicies[user];
    }
    
    /**
     * @dev Check if a policy can claim
     * @param policyId Policy ID
     * @return bool True if claim condition is met
     */
    function canClaim(uint256 policyId) external view returns (bool) {
        Policy memory policy = policies[policyId];
        
        if (!policy.isActive || policy.hasClaimed) {
            return false;
        }
        
        if (block.timestamp < policy.startDate || block.timestamp > policy.endDate) {
            return false;
        }
        
        return weatherOracle.checkClaimCondition(
            policy.locationId,
            policy.requiredDryDays,
            policy.maxRainfall
        );
    }
    
    /**
     * @dev Set premium rate (only owner)
     * @param newRate New premium rate in basis points (e.g., 500 = 5%)
     */
    function setPremiumRate(uint256 newRate) external onlyOwner {
        require(newRate > 0 && newRate <= 10000, "Invalid rate");
        uint256 oldRate = premiumRate;
        premiumRate = newRate;
        emit PremiumRateUpdated(oldRate, newRate);
    }
    
    /**
     * @dev Set coverage limits (only owner)
     */
    function setCoverageLimits(
        uint256 _minCoverageAmount,
        uint256 _maxCoverageAmount
    ) external onlyOwner {
        require(_minCoverageAmount > 0, "Min must be > 0");
        require(_maxCoverageAmount > _minCoverageAmount, "Max must be > min");
        minCoverageAmount = _minCoverageAmount;
        maxCoverageAmount = _maxCoverageAmount;
    }
    
    /**
     * @dev Set policy duration limits (only owner)
     */
    function setPolicyDurationLimits(
        uint256 _minDuration,
        uint256 _maxDuration
    ) external onlyOwner {
        require(_minDuration > 0, "Min duration must be > 0");
        require(_maxDuration > _minDuration, "Max must be > min");
        minPolicyDuration = _minDuration;
        maxPolicyDuration = _maxDuration;
    }
    
    /**
     * @dev Update insurance pool address (only owner)
     */
    function setInsurancePool(address _insurancePool) external onlyOwner {
        require(_insurancePool != address(0), "Invalid address");
        insurancePool = InsurancePool(payable(_insurancePool));
    }
    
    /**
     * @dev Update weather oracle address (only owner)
     */
    function setWeatherOracle(address _weatherOracle) external onlyOwner {
        require(_weatherOracle != address(0), "Invalid address");
        weatherOracle = WeatherOracleConsumer(_weatherOracle);
    }
}


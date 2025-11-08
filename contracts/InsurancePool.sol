// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title InsurancePool
 * @dev Manages the insurance fund pool for premium collection and claim payouts
 * Implements risk pooling and reserve management
 */
contract InsurancePool is Ownable, ReentrancyGuard {
    // Total funds in the pool
    uint256 public totalPoolBalance;
    
    // Total premiums collected
    uint256 public totalPremiumsCollected;
    
    // Total claims paid out
    uint256 public totalClaimsPaid;
    
    // Minimum reserve ratio (e.g., 150% = 1.5e18)
    uint256 public minReserveRatio = 150 * 10**16; // 150% in basis points
    
    // Address of the main insurance contract (only it can request payouts)
    address public insuranceContract;
    
    // Events
    event PremiumDeposited(address indexed payer, uint256 amount, uint256 newPoolBalance);
    event ClaimPaid(address indexed beneficiary, uint256 amount, uint256 newPoolBalance);
    event ReserveWithdrawn(address indexed to, uint256 amount);
    event InsuranceContractUpdated(address indexed oldContract, address indexed newContract);
    
    constructor(address initialOwner) Ownable(initialOwner) {}
    
    /**
     * @dev Set the insurance contract address (only owner)
     */
    function setInsuranceContract(address _insuranceContract) external onlyOwner {
        require(_insuranceContract != address(0), "Invalid address");
        address oldContract = insuranceContract;
        insuranceContract = _insuranceContract;
        emit InsuranceContractUpdated(oldContract, _insuranceContract);
    }
    
    /**
     * @dev Deposit premium into the pool
     * @param amount Amount of premium to deposit
     */
    function depositPremium(uint256 amount) external payable {
        require(amount > 0, "Amount must be greater than 0");
        
        // Accept both ETH and ERC20 tokens
        if (msg.value > 0) {
            require(msg.value == amount, "ETH amount mismatch");
            totalPoolBalance += amount;
        } else {
            // Assume ERC20 transfer was already made, just update accounting
            totalPoolBalance += amount;
        }
        
        totalPremiumsCollected += amount;
        emit PremiumDeposited(msg.sender, amount, totalPoolBalance);
    }
    
    /**
     * @dev Pay out a claim (only callable by insurance contract)
     * @param beneficiary Address to receive the claim payment
     * @param amount Amount to pay out
     */
    function payClaim(address payable beneficiary, uint256 amount) 
        external 
        nonReentrant 
    {
        require(msg.sender == insuranceContract, "Only insurance contract");
        require(beneficiary != address(0), "Invalid beneficiary");
        require(amount > 0, "Amount must be greater than 0");
        require(totalPoolBalance >= amount, "Insufficient pool balance");
        
        totalPoolBalance -= amount;
        totalClaimsPaid += amount;
        
        (bool success, ) = beneficiary.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit ClaimPaid(beneficiary, amount, totalPoolBalance);
    }
    
    /**
     * @dev Check if pool has sufficient reserves
     * @return bool True if reserves are adequate
     */
    function hasSufficientReserves() public view returns (bool) {
        if (totalClaimsPaid == 0) return true;
        uint256 reserveRatio = (totalPoolBalance * 100 * 10**16) / totalClaimsPaid;
        return reserveRatio >= minReserveRatio;
    }
    
    /**
     * @dev Get current reserve ratio
     * @return uint256 Reserve ratio in basis points
     */
    function getReserveRatio() public view returns (uint256) {
        if (totalClaimsPaid == 0) return type(uint256).max;
        return (totalPoolBalance * 100 * 10**16) / totalClaimsPaid;
    }
    
    /**
     * @dev Withdraw excess reserves (only owner, for reinsurance or emergency)
     * @param amount Amount to withdraw
     */
    function withdrawReserves(uint256 amount) external onlyOwner nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(totalPoolBalance >= amount, "Insufficient balance");
        
        // Ensure we maintain minimum reserves after withdrawal
        uint256 remainingBalance = totalPoolBalance - amount;
        if (totalClaimsPaid > 0) {
            uint256 newReserveRatio = (remainingBalance * 100 * 10**16) / totalClaimsPaid;
            require(newReserveRatio >= minReserveRatio, "Would violate minimum reserve ratio");
        }
        
        totalPoolBalance -= amount;
        
        (bool success, ) = payable(owner()).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit ReserveWithdrawn(owner(), amount);
    }
    
    /**
     * @dev Set minimum reserve ratio (only owner)
     * @param ratio New minimum reserve ratio (in basis points, e.g., 150 = 150%)
     */
    function setMinReserveRatio(uint256 ratio) external onlyOwner {
        require(ratio >= 100 * 10**16, "Ratio must be at least 100%");
        minReserveRatio = ratio;
    }
    
    /**
     * @dev Receive ETH directly
     */
    receive() external payable {
        totalPoolBalance += msg.value;
        totalPremiumsCollected += msg.value;
        emit PremiumDeposited(msg.sender, msg.value, totalPoolBalance);
    }
    
    /**
     * @dev Fallback function
     */
    fallback() external payable {
        revert("Direct ETH transfers not allowed");
    }
}


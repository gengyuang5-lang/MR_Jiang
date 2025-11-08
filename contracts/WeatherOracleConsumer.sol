// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title WeatherOracleConsumer
 * @dev Contract to consume weather data from Chainlink Oracle or similar service
 * This is a simplified version - in production, integrate with Chainlink Data Feeds
 * or Chainlink Functions for custom weather data
 */
contract WeatherOracleConsumer is Ownable {
    // Structure to store weather data for a location
    struct WeatherData {
        uint256 timestamp;
        uint256 temperature; // in Celsius * 100 (e.g., 2500 = 25.00°C)
        uint256 rainfall; // in mm * 100 (e.g., 500 = 5.00mm)
        uint256 consecutiveDryDays; // consecutive days without significant rainfall
        bool isValid;
    }
    
    // Mapping: locationId => WeatherData
    mapping(string => WeatherData) public weatherData;
    
    // Authorized oracle nodes (in production, use Chainlink)
    mapping(address => bool) public authorizedOracles;
    
    // Events
    event WeatherDataUpdated(
        string indexed locationId,
        uint256 temperature,
        uint256 rainfall,
        uint256 consecutiveDryDays,
        uint256 timestamp
    );
    event OracleAuthorized(address indexed oracle, bool authorized);
    
    constructor(address initialOwner) Ownable(initialOwner) {
        // Owner can act as oracle for testing
        authorizedOracles[initialOwner] = true;
    }
    
    /**
     * @dev Authorize or deauthorize an oracle node
     * @param oracle Address of the oracle
     * @param authorized Whether to authorize or deauthorize
     */
    function setOracleAuthorization(address oracle, bool authorized) external onlyOwner {
        authorizedOracles[oracle] = authorized;
        emit OracleAuthorized(oracle, authorized);
    }
    
    /**
     * @dev Update weather data (only authorized oracles)
     * In production, this would be called by Chainlink nodes
     * @param locationId Location identifier (e.g., "LAT_40.7128_LON_-74.0060")
     * @param temperature Temperature in Celsius * 100
     * @param rainfall Rainfall in mm * 100
     * @param consecutiveDryDays Number of consecutive days without significant rainfall
     */
    function updateWeatherData(
        string calldata locationId,
        uint256 temperature,
        uint256 rainfall,
        uint256 consecutiveDryDays
    ) external {
        require(authorizedOracles[msg.sender], "Not authorized oracle");
        require(bytes(locationId).length > 0, "Invalid location ID");
        
        weatherData[locationId] = WeatherData({
            timestamp: block.timestamp,
            temperature: temperature,
            rainfall: rainfall,
            consecutiveDryDays: consecutiveDryDays,
            isValid: true
        });
        
        emit WeatherDataUpdated(
            locationId,
            temperature,
            rainfall,
            consecutiveDryDays,
            block.timestamp
        );
    }
    
    /**
     * @dev Get weather data for a location
     * @param locationId Location identifier
     * @return WeatherData struct
     */
    function getWeatherData(string calldata locationId) 
        external 
        view 
        returns (WeatherData memory) 
    {
        return weatherData[locationId];
    }
    
    /**
     * @dev Check if weather condition is met for a claim
     * @param locationId Location identifier
     * @param requiredDryDays Required consecutive dry days to trigger claim
     * @param maxRainfall Maximum rainfall in mm * 100 to be considered "dry"
     * @return bool True if condition is met
     */
    function checkClaimCondition(
        string calldata locationId,
        uint256 requiredDryDays,
        uint256 maxRainfall
    ) external view returns (bool) {
        WeatherData memory data = weatherData[locationId];
        require(data.isValid, "Weather data not available");
        
        // Check if consecutive dry days meets requirement
        // and recent rainfall is below threshold
        return data.consecutiveDryDays >= requiredDryDays && 
               data.rainfall <= maxRainfall;
    }
    
    /**
     * @dev Batch update weather data for multiple locations
     * @param locationIds Array of location identifiers
     * @param temperatures Array of temperatures
     * @param rainfalls Array of rainfall amounts
     * @param consecutiveDryDaysArray Array of consecutive dry days
     */
    function batchUpdateWeatherData(
        string[] calldata locationIds,
        uint256[] calldata temperatures,
        uint256[] calldata rainfalls,
        uint256[] calldata consecutiveDryDaysArray
    ) external {
        require(authorizedOracles[msg.sender], "Not authorized oracle");
        require(
            locationIds.length == temperatures.length &&
            temperatures.length == rainfalls.length &&
            rainfalls.length == consecutiveDryDaysArray.length,
            "Array length mismatch"
        );
        
        for (uint256 i = 0; i < locationIds.length; i++) {
            weatherData[locationIds[i]] = WeatherData({
                timestamp: block.timestamp,
                temperature: temperatures[i],
                rainfall: rainfalls[i],
                consecutiveDryDays: consecutiveDryDaysArray[i],
                isValid: true
            });
            
            emit WeatherDataUpdated(
                locationIds[i],
                temperatures[i],
                rainfalls[i],
                consecutiveDryDaysArray[i],
                block.timestamp
            );
        }
    }
}


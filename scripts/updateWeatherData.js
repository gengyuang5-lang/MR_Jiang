/**
 * Script to update weather data for testing
 * Usage: node scripts/updateWeatherData.js <ORACLE_ADDRESS> <LOCATION_ID> <TEMPERATURE> <RAINFALL> <DRY_DAYS>
 */

const hre = require("hardhat");

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 5) {
    console.log("Usage: node scripts/updateWeatherData.js <ORACLE_ADDRESS> <LOCATION_ID> <TEMPERATURE> <RAINFALL> <DRY_DAYS>");
    console.log("Example: node scripts/updateWeatherData.js 0x123... LAT_40.7128_LON_-74.0060 3000 50 20");
    process.exit(1);
  }

  const [oracleAddress, locationId, temperature, rainfall, dryDays] = args;
  
  const [signer] = await hre.ethers.getSigners();
  console.log("Updating weather data with account:", signer.address);
  
  const WeatherOracleConsumer = await hre.ethers.getContractFactory("WeatherOracleConsumer");
  const oracle = WeatherOracleConsumer.attach(oracleAddress);
  
  // Check if signer is authorized
  const isAuthorized = await oracle.authorizedOracles(signer.address);
  if (!isAuthorized) {
    console.error("Error: Account is not authorized to update weather data");
    console.log("Authorize this account first using setOracleAuthorization()");
    process.exit(1);
  }
  
  console.log("\nUpdating weather data...");
  console.log("Location ID:", locationId);
  console.log("Temperature:", temperature, "(Celsius × 100)");
  console.log("Rainfall:", rainfall, "(mm × 100)");
  console.log("Consecutive Dry Days:", dryDays);
  
  const tx = await oracle.updateWeatherData(
    locationId,
    BigInt(temperature),
    BigInt(rainfall),
    BigInt(dryDays)
  );
  
  console.log("\nTransaction hash:", tx.hash);
  console.log("Waiting for confirmation...");
  
  await tx.wait();
  
  console.log("\n✅ Weather data updated successfully!");
  
  // Verify the update
  const weatherData = await oracle.getWeatherData(locationId);
  console.log("\nUpdated weather data:");
  console.log("- Timestamp:", new Date(Number(weatherData.timestamp) * 1000).toLocaleString());
  console.log("- Temperature:", Number(weatherData.temperature) / 100, "°C");
  console.log("- Rainfall:", Number(weatherData.rainfall) / 100, "mm");
  console.log("- Consecutive Dry Days:", Number(weatherData.consecutiveDryDays));
  console.log("- Valid:", weatherData.isValid);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


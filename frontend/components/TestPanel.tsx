"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import {
  connectWallet,
  getInsuranceContract,
  getWeatherOracleContract,
  getInsurancePoolContract,
  getProvider,
} from "@/lib/web3";
import { CONTRACT_ADDRESSES } from "@/lib/contracts";

interface ContractStats {
  insuranceOwner: string;
  poolBalance: string;
  totalPremiums: string;
  totalClaims: string;
  reserveRatio: string;
  premiumRate: string;
  minCoverage: string;
  maxCoverage: string;
  minDuration: string;
  maxDuration: string;
}

export default function TestPanel() {
  const [connected, setConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string>("");
  const [isOwner, setIsOwner] = useState(false);
  const [stats, setStats] = useState<ContractStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [premiumRate, setPremiumRate] = useState("");
  const [minCoverage, setMinCoverage] = useState("");
  const [maxCoverage, setMaxCoverage] = useState("");
  const [minDuration, setMinDuration] = useState("");
  const [maxDuration, setMaxDuration] = useState("");

  // Weather data form
  const [weatherLocationId, setWeatherLocationId] = useState("");
  const [temperature, setTemperature] = useState("");
  const [rainfall, setRainfall] = useState("");
  const [consecutiveDryDays, setConsecutiveDryDays] = useState("");

  // Claim form
  const [claimPolicyId, setClaimPolicyId] = useState("");

  // Oracle authorization
  const [oracleAddress, setOracleAddress] = useState("");
  const [oracleAuthorized, setOracleAuthorized] = useState(false);

  // Pool deposit
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const provider = getProvider();
      if (provider) {
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setUserAddress(address);
        setConnected(true);
        await loadStats();
        await checkOwnership();
      }
    } catch (err) {
      console.log("Not connected");
    }
  };

  const handleConnect = async () => {
    try {
      const { signer } = await connectWallet();
      const address = await signer.getAddress();
      setUserAddress(address);
      setConnected(true);
      await loadStats();
      await checkOwnership();
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    }
  };

  const checkOwnership = async () => {
    try {
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const owner = await insuranceContract.owner();
      const address = await signer.getAddress();
      setIsOwner(owner.toLowerCase() === address.toLowerCase());
    } catch (err) {
      setIsOwner(false);
    }
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const poolContract = getInsurancePoolContract(signer);

      const [
        owner,
        poolBalance,
        totalPremiums,
        totalClaims,
        reserveRatio,
        premiumRate,
        minCoverage,
        maxCoverage,
        minDuration,
        maxDuration,
      ] = await Promise.all([
        insuranceContract.owner(),
        poolContract.totalPoolBalance(),
        poolContract.totalPremiumsCollected(),
        poolContract.totalClaimsPaid(),
        poolContract.getReserveRatio(),
        insuranceContract.premiumRate(),
        insuranceContract.minCoverageAmount(),
        insuranceContract.maxCoverageAmount(),
        insuranceContract.minPolicyDuration(),
        insuranceContract.maxPolicyDuration(),
      ]);

      // Format reserve ratio - handle very large numbers
      // Contract returns: (totalPoolBalance * 100 * 10**16) / totalClaimsPaid
      // If totalClaimsPaid == 0, returns type(uint256).max
      let reserveRatioFormatted = "N/A";
      const maxUint256 = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF");
      const maxSafe = BigInt("115792089237316195423570985008687907853269984665640564039457");
      
      if (reserveRatio === maxUint256 || reserveRatio > maxSafe) {
        // No claims paid yet, show as "无限" (infinite)
        reserveRatioFormatted = "无限";
      } else if (reserveRatio > BigInt(0)) {
        // Convert from the contract's format to percentage
        // Contract: (poolBalance * 100 * 10^16) / claimsPaid
        // We need to divide by 10^18 to get percentage
        const ratioPercent = Number(reserveRatio) / 1e18;
        reserveRatioFormatted = ratioPercent.toFixed(2) + "%";
      }

      setStats({
        insuranceOwner: owner,
        poolBalance: ethers.formatEther(poolBalance),
        totalPremiums: ethers.formatEther(totalPremiums),
        totalClaims: ethers.formatEther(totalClaims),
        reserveRatio: reserveRatioFormatted,
        premiumRate: premiumRate.toString(),
        minCoverage: ethers.formatEther(minCoverage),
        maxCoverage: ethers.formatEther(maxCoverage),
        minDuration: (Number(minDuration) / (24 * 60 * 60)).toString(),
        maxDuration: (Number(maxDuration) / (24 * 60 * 60)).toString(),
      });

      // Pre-fill forms
      setPremiumRate((Number(premiumRate) / 100).toString());
      setMinCoverage(ethers.formatEther(minCoverage));
      setMaxCoverage(ethers.formatEther(maxCoverage));
      setMinDuration((Number(minDuration) / (24 * 60 * 60)).toString());
      setMaxDuration((Number(maxDuration) / (24 * 60 * 60)).toString());
    } catch (err: any) {
      setError(err.message || "Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  const updatePremiumRate = async () => {
    if (!isOwner) {
      setError("Only contract owner can update premium rate");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const rateInBasisPoints = BigInt(Math.floor(Number(premiumRate) * 100));
      const tx = await insuranceContract.setPremiumRate(rateInBasisPoints);
      setSuccess(`Transaction submitted: ${tx.hash}`);
      await tx.wait();
      setSuccess(`Premium rate updated successfully!`);
      await loadStats();
    } catch (err: any) {
      setError(err.message || "Failed to update premium rate");
    } finally {
      setLoading(false);
    }
  };

  const updateCoverageLimits = async () => {
    if (!isOwner) {
      setError("Only contract owner can update coverage limits");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const minCoverageWei = ethers.parseEther(minCoverage);
      const maxCoverageWei = ethers.parseEther(maxCoverage);
      const tx = await insuranceContract.setCoverageLimits(
        minCoverageWei,
        maxCoverageWei
      );
      setSuccess(`Transaction submitted: ${tx.hash}`);
      await tx.wait();
      setSuccess(`Coverage limits updated successfully!`);
      await loadStats();
    } catch (err: any) {
      setError(err.message || "Failed to update coverage limits");
    } finally {
      setLoading(false);
    }
  };

  const updateDurationLimits = async () => {
    if (!isOwner) {
      setError("Only contract owner can update duration limits");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const minDurationSeconds = BigInt(Math.floor(Number(minDuration) * 24 * 60 * 60));
      const maxDurationSeconds = BigInt(Math.floor(Number(maxDuration) * 24 * 60 * 60));
      const tx = await insuranceContract.setPolicyDurationLimits(
        minDurationSeconds,
        maxDurationSeconds
      );
      setSuccess(`Transaction submitted: ${tx.hash}`);
      await tx.wait();
      setSuccess(`Duration limits updated successfully!`);
      await loadStats();
    } catch (err: any) {
      setError(err.message || "Failed to update duration limits");
    } finally {
      setLoading(false);
    }
  };

  const updateWeatherData = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const weatherOracle = getWeatherOracleContract(signer);
      const temp = BigInt(Math.floor(Number(temperature) * 100));
      const rain = BigInt(Math.floor(Number(rainfall) * 100));
      const dryDays = BigInt(consecutiveDryDays);
      const tx = await weatherOracle.updateWeatherData(
        weatherLocationId,
        temp,
        rain,
        dryDays
      );
      setSuccess(`Transaction submitted: ${tx.hash}`);
      await tx.wait();
      setSuccess(`Weather data updated successfully!`);
    } catch (err: any) {
      setError(err.message || "Failed to update weather data");
    } finally {
      setLoading(false);
    }
  };

  const processClaim = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);
      const tx = await insuranceContract.processClaim(claimPolicyId);
      setSuccess(`✅ 交易已提交！\n交易哈希: ${tx.hash}\n\n正在等待确认...`);
      await tx.wait();
      setSuccess(`✅ 理赔处理成功！\n交易哈希: ${tx.hash}\n\n理赔金额将转入保单持有人的钱包。`);
      await loadStats();
    } catch (err: any) {
      const errorMessage = err.message || err.reason || "Failed to process claim";
      let friendlyMessage = errorMessage;
      
      if (errorMessage.includes("Claim condition not met")) {
        friendlyMessage = `❌ 理赔条件未满足\n\n当前的天气数据不满足该保单的理赔条件。\n\n理赔条件需要同时满足：\n1. 连续干旱天数 >= 保单要求的天数（例如：>= 15天）\n2. 降雨量 <= 保单设置的最大降雨量（例如：<= 1mm）\n\n常见错误：\n⚠️ 如果保单的 Max Rainfall 是 1mm，您设置的降雨量必须 <= 1.0mm\n⚠️ 如果保单的 Max Rainfall 是 1mm，您设置了 150mm，则 150 > 1，不满足条件\n\n解决方案：\n1. 查看保单详情中的 "Max Rainfall" 值（例如：1 mm）\n2. 在"更新天气数据"中，将降雨量设置为 <= Max Rainfall 的值（例如：0.5 或 1.0）\n3. 确保连续干旱天数 >= 保单要求的干旱天数\n4. 更新天气数据后重试理赔`;
      } else if (errorMessage.includes("Weather data not available")) {
        friendlyMessage = `❌ 天气数据不可用\n\n请先为该保单的位置ID更新天气数据。`;
      } else if (errorMessage.includes("Policy not in active period")) {
        friendlyMessage = `❌ 保单不在有效期内\n\n该保单尚未开始或已经过期。`;
      } else if (errorMessage.includes("Claim already processed")) {
        friendlyMessage = `❌ 理赔已处理\n\n该保单的理赔已经处理过了。`;
      }
      
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleOracleAuthorization = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const { signer } = await connectWallet();
      const weatherOracle = getWeatherOracleContract(signer);
      const tx = await weatherOracle.setOracleAuthorization(
        oracleAddress,
        !oracleAuthorized
      );
      setSuccess(`Transaction submitted: ${tx.hash}`);
      await tx.wait();
      setSuccess(`Oracle authorization updated successfully!`);
      await checkOracleAuthorization();
    } catch (err: any) {
      setError(err.message || "Failed to update oracle authorization");
    } finally {
      setLoading(false);
    }
  };

  const checkOracleAuthorization = async () => {
    try {
      const { signer } = await connectWallet();
      const weatherOracle = getWeatherOracleContract(signer);
      const authorized = await weatherOracle.authorizedOracles(oracleAddress);
      setOracleAuthorized(authorized);
    } catch (err) {
      console.error("Failed to check oracle authorization:", err);
    }
  };

  const depositToPool = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      if (!depositAmount || parseFloat(depositAmount) <= 0) {
        setError("请输入有效的充值金额");
        return;
      }

      const { signer } = await connectWallet();
      const poolContract = getInsurancePoolContract(signer);
      const amount = ethers.parseEther(depositAmount);
      
      const tx = await poolContract.depositPremium(amount, { value: amount });
      setSuccess(`✅ 交易已提交！\n交易哈希: ${tx.hash}\n\n正在等待确认...`);
      await tx.wait();
      setSuccess(`✅ 资金池充值成功！\n交易哈希: ${tx.hash}\n\n已向资金池充值 ${depositAmount} ETH`);
      setDepositAmount("");
      await loadStats();
    } catch (err: any) {
      const errorMessage = err.message || err.reason || "Failed to deposit to pool";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const withdrawFromPool = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
        setError("请输入有效的提取金额");
        return;
      }

      const { signer } = await connectWallet();
      const poolContract = getInsurancePoolContract(signer);
      const amount = ethers.parseEther(withdrawAmount);
      
      const tx = await poolContract.withdrawReserves(amount);
      setSuccess(`✅ 交易已提交！\n交易哈希: ${tx.hash}\n\n正在等待确认...`);
      await tx.wait();
      setSuccess(`✅ 资金提取成功！\n交易哈希: ${tx.hash}\n\n已从资金池提取 ${withdrawAmount} ETH 到您的钱包`);
      setWithdrawAmount("");
      await loadStats();
    } catch (err: any) {
      const errorMessage = err.message || err.reason || "Failed to withdraw from pool";
      let friendlyMessage = errorMessage;
      
      if (errorMessage.includes("Would violate minimum reserve ratio")) {
        friendlyMessage = `❌ 提取失败：违反最小准备金比率\n\n如果资金池有理赔记录，需要先降低最小准备金比率才能提取更多资金。\n\n解决方案：\n1. 先使用"提取所有资金"功能（会自动处理）\n2. 或手动将最小准备金比率降低到 100%`;
      }
      
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  const withdrawAllFromPool = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const { signer } = await connectWallet();
      const poolContract = getInsurancePoolContract(signer);
      
      // 获取当前状态
      const [poolBalance, totalClaimsPaid, minReserveRatio] = await Promise.all([
        poolContract.totalPoolBalance(),
        poolContract.totalClaimsPaid(),
        poolContract.minReserveRatio(),
      ]);

      if (poolBalance === BigInt(0)) {
        setError("资金池余额为 0，无需提取");
        return;
      }

      // 如果有理赔记录，需要先降低最小准备金比率
      if (totalClaimsPaid > BigInt(0)) {
        // 将最小准备金比率降低到 100% (1e18)
        const minRatio = BigInt("100") * BigInt("10") ** BigInt("16"); // 100%
        if (minReserveRatio > minRatio) {
          setSuccess("正在降低最小准备金比率...");
          const setRatioTx = await poolContract.setMinReserveRatio(minRatio);
          await setRatioTx.wait();
        }
      }

      // 提取所有资金
      setSuccess("正在提取所有资金...");
      const tx = await poolContract.withdrawReserves(poolBalance);
      setSuccess(`✅ 交易已提交！\n交易哈希: ${tx.hash}\n\n正在等待确认...`);
      await tx.wait();
      setSuccess(`✅ 所有资金提取成功！\n交易哈希: ${tx.hash}\n\n已从资金池提取 ${ethers.formatEther(poolBalance)} ETH 到您的钱包`);
      await loadStats();
    } catch (err: any) {
      const errorMessage = err.message || err.reason || "Failed to withdraw all from pool";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!connected) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">测试面板</h2>
        <p className="text-gray-900 mb-4">
          请先连接钱包以访问测试功能
        </p>
        <button
          onClick={handleConnect}
          className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
        >
          连接钱包
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold text-gray-900">测试面板</h2>
            <p className="text-sm text-gray-900 mt-1 break-words">
              连接地址: {userAddress}
            </p>
            {isOwner && (
              <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                合约所有者
              </span>
            )}
          </div>
          <button
            onClick={loadStats}
            disabled={loading}
            className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? "加载中..." : "刷新数据"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}
      </div>

      {/* Contract Statistics */}
      {stats && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-4 text-gray-900">合约状态</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">资金池余额</p>
              <p className="text-lg font-bold text-gray-900 break-words">{stats.poolBalance} ETH</p>
              {CONTRACT_ADDRESSES.INSURANCE_POOL && (
                <p className="text-xs text-gray-600 mt-1 break-all">
                  地址: {CONTRACT_ADDRESSES.INSURANCE_POOL}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">总保费收入</p>
              <p className="text-lg font-bold text-gray-900 break-words">{stats.totalPremiums} ETH</p>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">总理赔金额</p>
              <p className="text-lg font-bold text-gray-900 break-words">{stats.totalClaims} ETH</p>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">准备金比率</p>
              <p className="text-lg font-bold text-gray-900 break-words">{stats.reserveRatio}</p>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">当前保费率</p>
              <p className="text-lg font-bold text-gray-900 break-words">{stats.premiumRate} bps</p>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 font-semibold mb-1">合约所有者</p>
              <p className="text-xs font-mono text-gray-900 break-all">{stats.insuranceOwner}</p>
            </div>
          </div>
        </div>
      )}

      {/* Admin Functions */}
      {isOwner && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold mb-4 text-gray-900">管理员功能</h3>
          <div className="space-y-6">
            {/* Premium Rate */}
            <div className="border-b pb-4">
              <h4 className="font-semibold mb-2 text-gray-900">修改保费率</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={premiumRate}
                  onChange={(e) => setPremiumRate(e.target.value)}
                  placeholder="例如: 5 (表示 5%)"
                  className={`flex-1 px-3 py-2 border border-gray-300 rounded-md ${
                    premiumRate ? "text-gray-900" : "text-gray-700"
                  }`}
                />
                <button
                  onClick={updatePremiumRate}
                  disabled={loading}
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  更新
                </button>
              </div>
              <p className="text-xs text-gray-900 mt-1">
                当前: {stats?.premiumRate} bps (1 bps = 0.01%)
              </p>
            </div>

            {/* Coverage Limits */}
            <div className="border-b pb-4">
              <h4 className="font-semibold mb-2 text-gray-900">修改保障金额范围</h4>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-sm text-gray-800 font-medium">最小金额 (ETH)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={minCoverage}
                    onChange={(e) => setMinCoverage(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                      minCoverage ? "text-gray-900" : "text-gray-700"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-800 font-medium">最大金额 (ETH)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={maxCoverage}
                    onChange={(e) => setMaxCoverage(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                      maxCoverage ? "text-gray-900" : "text-gray-700"
                    }`}
                  />
                </div>
              </div>
              <button
                onClick={updateCoverageLimits}
                disabled={loading}
                className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                更新保障金额范围
              </button>
            </div>

            {/* Duration Limits */}
            <div>
              <h4 className="font-semibold mb-2 text-gray-900">修改保单期限范围</h4>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-sm text-gray-800 font-medium">最小期限 (天)</label>
                  <input
                    type="number"
                    value={minDuration}
                    onChange={(e) => setMinDuration(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                      minDuration ? "text-gray-900" : "text-gray-700"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-800 font-medium">最大期限 (天)</label>
                  <input
                    type="number"
                    value={maxDuration}
                    onChange={(e) => setMaxDuration(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                      maxDuration ? "text-gray-900" : "text-gray-700"
                    }`}
                  />
                </div>
              </div>
              <button
                onClick={updateDurationLimits}
                disabled={loading}
                className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                更新期限范围
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pool Management */}
      <div className="bg-white p-6 rounded-lg shadow-md border-2 border-yellow-300">
        <h3 className="text-xl font-bold mb-4 text-gray-900">💰 资金池管理</h3>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <p className="text-sm font-semibold text-yellow-900 mb-2">⚠️ 重要提示</p>
          <p className="text-xs text-yellow-800 mb-2">
            如果遇到"资金池余额不足"的错误，需要先向资金池充值才能创建保单或处理理赔。
          </p>
          <p className="text-xs text-yellow-800 mb-2">
            当前资金池余额: <strong className="text-yellow-900">{stats?.poolBalance || "加载中..."} ETH</strong>
          </p>
          {CONTRACT_ADDRESSES.INSURANCE_POOL && (
            <div className="mt-3 p-2 bg-white rounded border border-yellow-300">
              <p className="text-xs font-semibold text-yellow-900 mb-1">资金池合约地址（可直接转账）:</p>
              <p className="text-xs font-mono text-yellow-800 break-all">{CONTRACT_ADDRESSES.INSURANCE_POOL}</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(CONTRACT_ADDRESSES.INSURANCE_POOL);
                  alert("地址已复制到剪贴板！\n\n您可以在 MetaMask 中直接向此地址转账 ETH。");
                }}
                className="mt-2 text-xs bg-yellow-600 text-white px-2 py-1 rounded hover:bg-yellow-700"
              >
                📋 复制地址
              </button>
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              充值金额 (ETH)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="例如: 1.0"
              className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                depositAmount ? "text-gray-900" : "text-gray-700"
              }`}
            />
          </div>
          <button
            onClick={depositToPool}
            disabled={loading || !depositAmount}
            className="w-full bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700 disabled:opacity-50"
          >
            {loading ? "处理中..." : "向资金池充值"}
          </button>
          <p className="text-xs text-gray-700">
            💡 提示: 资金池用于支付理赔。建议至少充值 2 ETH 以确保系统正常运行。
          </p>
        </div>

        {/* Withdraw Section */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-lg font-semibold mb-3 text-gray-900">提取资金</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                提取金额 (ETH)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="例如: 1.0"
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  withdrawAmount ? "text-gray-900" : "text-gray-700"
                }`}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={withdrawFromPool}
                disabled={loading || !withdrawAmount}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? "处理中..." : "提取指定金额"}
              </button>
              <button
                onClick={withdrawAllFromPool}
                disabled={loading}
                className="flex-1 bg-red-700 text-white py-2 px-4 rounded-md hover:bg-red-800 disabled:opacity-50"
              >
                {loading ? "处理中..." : "提取所有资金"}
              </button>
            </div>
            <p className="text-xs text-red-700">
              ⚠️ 警告: 提取资金后，资金池可能无法支付理赔。请谨慎操作！
            </p>
          </div>
        </div>
      </div>

      {/* Weather Data Update */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4 text-gray-900">更新天气数据</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-sm font-semibold text-blue-900 mb-2">💡 理赔条件说明</p>
          <p className="text-xs text-blue-800 mb-1">
            理赔需要同时满足两个条件：
          </p>
          <ol className="text-xs text-blue-800 space-y-1 ml-4 list-decimal">
            <li><strong>连续干旱天数</strong> &gt;= 保单要求的干旱天数（例如：&gt;= 15天）</li>
            <li><strong>降雨量</strong> &lt;= 保单设置的最大降雨量（例如：&lt;= 1mm）</li>
          </ol>
          <p className="text-xs text-blue-800 mt-2">
            ⚠️ 注意：如果保单的 Max Rainfall 是 1mm，则降雨量必须设置为 ≤ 1.0mm 才能触发理赔！
          </p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              位置 ID
            </label>
            <input
              type="text"
              value={weatherLocationId}
              onChange={(e) => setWeatherLocationId(e.target.value)}
              placeholder="例如: LAT_40.7128_LON_-74.0060"
              className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                weatherLocationId ? "text-gray-900" : "text-gray-700"
              }`}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                温度 (°C)
              </label>
              <input
                type="number"
                step="0.01"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  temperature ? "text-gray-900" : "text-gray-700"
                }`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                降雨量 (mm) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={rainfall}
                onChange={(e) => setRainfall(e.target.value)}
                placeholder="例如: 0.5"
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  rainfall ? "text-gray-900" : "text-gray-700"
                }`}
              />
              <p className="text-xs text-gray-600 mt-1">
                必须 &lt;= 保单的 Max Rainfall 值
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                连续干旱天数 <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={consecutiveDryDays}
                onChange={(e) => setConsecutiveDryDays(e.target.value)}
                placeholder="例如: 20"
                className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                  consecutiveDryDays ? "text-gray-900" : "text-gray-700"
                }`}
              />
              <p className="text-xs text-gray-600 mt-1">
                必须 &gt;= 保单要求的干旱天数
              </p>
            </div>
          </div>
          <button
            onClick={updateWeatherData}
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            更新天气数据
          </button>
        </div>
      </div>

      {/* Process Claim */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4 text-gray-900">触发理赔</h3>
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-sm font-semibold text-blue-900 mb-2">📌 如何找到保单ID？</p>
            <ol className="text-xs text-blue-800 space-y-1 ml-4 list-decimal">
              <li>返回主页，在"My Policies"区域查看您的保单列表</li>
              <li>每个保单卡片的标题显示为"Policy #0"、"Policy #1"等</li>
              <li><strong>数字部分就是保单ID</strong>（例如：Policy #0 的保单ID是 0）</li>
              <li>每个保单卡片上也有蓝色的"保单ID: X"标签，可以直接复制</li>
            </ol>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-1">
              保单 ID <span className="text-xs text-gray-600 font-normal">(从"My Policies"列表中查找)</span>
            </label>
            <input
              type="number"
              value={claimPolicyId}
              onChange={(e) => setClaimPolicyId(e.target.value)}
              placeholder="例如: 0, 1, 2..."
              className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                claimPolicyId ? "text-gray-900" : "text-gray-700"
              }`}
            />
            {claimPolicyId && (
              <p className="mt-1 text-xs text-green-700">
                ✓ 已输入保单ID: {claimPolicyId}
              </p>
            )}
          </div>
          <button
            onClick={processClaim}
            disabled={loading}
            className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 disabled:opacity-50"
          >
            处理理赔
          </button>
          <p className="text-xs text-gray-900">
            注意: 理赔前请确保天气数据已满足保单的触发条件
          </p>
        </div>
      </div>

      {/* Oracle Authorization */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4 text-gray-900">预言机授权管理</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              预言机地址
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={oracleAddress}
                onChange={(e) => setOracleAddress(e.target.value)}
                placeholder="0x..."
                className={`flex-1 px-3 py-2 border border-gray-300 rounded-md ${
                  oracleAddress ? "text-gray-900" : "text-gray-700"
                }`}
              />
              <button
                onClick={checkOracleAuthorization}
                className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
              >
                检查
              </button>
            </div>
            {oracleAddress && (
              <p className="text-xs text-gray-900 mt-1">
                当前状态: {oracleAuthorized ? "已授权" : "未授权"}
              </p>
            )}
          </div>
          <button
            onClick={toggleOracleAuthorization}
            disabled={loading || !oracleAddress}
            className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50"
          >
            {oracleAuthorized ? "取消授权" : "授权"}
          </button>
        </div>
      </div>
    </div>
  );
}


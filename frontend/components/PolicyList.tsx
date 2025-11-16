"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";
import { connectWallet, getInsuranceContract } from "@/lib/web3";

interface Policy {
  policyId: bigint;
  policyholder: string;
  locationId: string;
  coverageAmount: bigint;
  premium: bigint;
  startDate: bigint;
  endDate: bigint;
  requiredDryDays: bigint;
  maxRainfall: bigint;
  isActive: boolean;
  hasClaimed: boolean;
  claimAmount: bigint;
}

export default function PolicyList() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState<string | null>(null);
  const [processingClaim, setProcessingClaim] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);

  const loadPolicies = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (loadingRef.current) {
      console.log("Already loading, skipping...");
      return;
    }
    
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      // Check if MetaMask is installed
      if (typeof window.ethereum === "undefined") {
        setAccount(null);
        setPolicies([]);
        setError(null);
        setLoading(false);
        loadingRef.current = false;
        return;
      }

      // Check if contract address is configured
      try {
        const { CONTRACT_ADDRESSES } = await import("@/lib/contracts");
        if (!CONTRACT_ADDRESSES.INSURANCE || CONTRACT_ADDRESSES.INSURANCE === "") {
          console.warn("合约地址未配置");
          setError("合约地址未配置，请检查 .env.local 文件");
          setAccount(null);
          setPolicies([]);
          setLoading(false);
          loadingRef.current = false;
          return;
        }
        setError(null); // Clear error if contract is configured
      } catch (err) {
        console.error("Error checking contract address:", err);
        setError("无法检查合约配置");
        setAccount(null);
        setPolicies([]);
        setLoading(false);
        loadingRef.current = false;
        return;
      }

      // Create provider with timeout
      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Set timeout for account listing
      const accountsPromise = provider.listAccounts();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Request timeout")), 10000)
      );
      
      const accounts = await Promise.race([accountsPromise, timeoutPromise]) as any[];
      
      if (!accounts || accounts.length === 0) {
        setAccount(null);
        setPolicies([]);
        setError(null);
        setLoading(false);
        loadingRef.current = false;
        return;
      }

      setAccount(accounts[0].address);
      const signer = await provider.getSigner();
      
      // Check if contract is accessible
      try {
        const insuranceContract = getInsuranceContract(signer);
        
        // Set timeout for contract calls
        const policyIdsPromise = insuranceContract.getUserPolicies(accounts[0].address);
        const policyIdsTimeout = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("Contract call timeout")), 15000)
        );
        
        const policyIds = await Promise.race([policyIdsPromise, policyIdsTimeout]) as bigint[];
        
        if (!policyIds || policyIds.length === 0) {
          setPolicies([]);
          setError(null);
          setLoading(false);
          loadingRef.current = false;
          return;
        }

        // Fetch policy details with timeout
        const policyPromises = policyIds.map((id: bigint) => {
          const policyPromise = insuranceContract.getPolicy(id);
          const timeout = new Promise((_, reject) => 
            setTimeout(() => reject(new Error(`Policy ${id} fetch timeout`)), 10000)
          );
          return Promise.race([policyPromise, timeout]);
        });
        
        const policyData = await Promise.all(policyPromises);
        setPolicies(policyData as Policy[]);
        setError(null); // Clear any previous errors
      } catch (contractError: any) {
        console.error("Error loading policies from contract:", contractError);
        // Don't reset account if it's just a contract error
        if (contractError.message?.includes("timeout")) {
          setError("合约调用超时，请检查网络连接或稍后重试");
        } else if (contractError.message?.includes("未配置")) {
          setError("合约地址未配置，请检查 .env.local 文件");
        } else {
          setError(contractError.message || "加载保单失败，请检查网络连接");
        }
        setPolicies([]);
      }
    } catch (error: any) {
      console.error("Error loading policies:", error);
      // Only reset account if it's a fundamental error (no wallet, etc.)
      if (error.message?.includes("MetaMask") || error.message?.includes("timeout")) {
        setError(error.message || "请求超时，请检查网络连接");
        // Keep account if it was set before
      } else {
        setAccount(null);
        setError(null); // Clear error for fundamental issues
      }
      setPolicies([]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    // Quick check first - if no wallet, stop immediately
    if (typeof window.ethereum === "undefined") {
      setLoading(false);
      setAccount(null);
      setPolicies([]);
      return;
    }
    
    // Delay initial load slightly to avoid race conditions
    const timer = setTimeout(() => {
      loadPolicies();
    }, 100);
    
    // Listen for account changes
    const handleAccountsChanged = () => {
      // Delay to avoid rapid successive calls
      setTimeout(() => {
        loadPolicies();
      }, 300);
    };
    
    const handleChainChanged = () => {
      // Chain change reloads the page, but handle it anyway
      setTimeout(() => {
        loadPolicies();
      }, 300);
    };
    
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    
    return () => {
      clearTimeout(timer);
      if (typeof window.ethereum !== "undefined") {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      }
    };
  }, [loadPolicies]);

  const handleProcessClaim = async (policyId: bigint) => {
    setProcessingClaim(Number(policyId));
    try {
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);

      const tx = await insuranceContract.processClaim(policyId);
      await tx.wait();

      alert(`✅ 理赔处理成功！\n交易哈希: ${tx.hash}\n\n您的理赔金额将转入您的钱包。`);
      loadPolicies(); // Reload policies
    } catch (error: any) {
      console.error("Error processing claim:", error);
      const errorMessage = error.message || error.reason || "Failed to process claim";
      
      // 提供更友好的错误提示
      let friendlyMessage = errorMessage;
      if (errorMessage.includes("Weather data not available")) {
        friendlyMessage = `❌ 天气数据不可用\n\n该位置 (${policies.find(p => Number(p.policyId) === Number(policyId))?.locationId}) 的天气数据尚未更新。\n\n请先前往"测试面板"更新该位置的天气数据，然后再尝试处理理赔。\n\n操作步骤：\n1. 点击右上角"🧪 测试面板"\n2. 在"更新天气数据"区域输入位置ID\n3. 填写天气数据并提交\n4. 返回此页面再次尝试理赔`;
      } else if (errorMessage.includes("Claim condition not met")) {
        friendlyMessage = `❌ 理赔条件未满足\n\n当前的天气数据不满足该保单的理赔条件。\n\n请检查：\n- 连续干旱天数是否达到要求\n- 降雨量是否在限制范围内`;
      } else if (errorMessage.includes("Policy not in active period")) {
        friendlyMessage = `❌ 保单不在有效期内\n\n该保单尚未开始或已经过期。\n\n请检查保单的开始和结束日期。`;
      } else if (errorMessage.includes("Claim already processed")) {
        friendlyMessage = `❌ 理赔已处理\n\n该保单的理赔已经处理过了。`;
      }
      
      alert(friendlyMessage);
    } finally {
      setProcessingClaim(null);
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };

  const formatEther = (value: bigint) => {
    return ethers.formatEther(value);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">My Policies</h2>
        {account && (
          <button
            onClick={loadPolicies}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? "刷新中..." : "🔄 刷新"}
          </button>
        )}
      </div>
      
      {loading && (
        <div className="text-center py-8 text-gray-700">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-2"></div>
          正在加载保单...
        </div>
      )}

      {error && (
        <div className="text-center py-4 bg-red-50 border border-red-200 rounded-lg mb-4">
          <p className="text-red-700 mb-2">⚠️ 错误</p>
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null);
              loadPolicies();
            }}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
          >
            重试
          </button>
        </div>
      )}

      {!loading && !account && !error && (
        <div className="text-center py-8 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-gray-700 mb-2">📝 请先连接钱包</p>
          <p className="text-sm text-gray-800">
            点击右上角的 "Connect Wallet" 按钮连接您的钱包，然后即可查看您的保单
          </p>
        </div>
      )}

      {!loading && account && policies.length === 0 && (
        <div className="text-center py-8 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-gray-700 mb-2">📋 暂无保单</p>
          <p className="text-sm text-gray-800">
            您还没有创建任何保单。请在上方创建您的第一个保单！
          </p>
          <button
            onClick={loadPolicies}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          >
            🔄 刷新列表
          </button>
        </div>
      )}

      {!loading && account && policies.length > 0 && (
        <div className="space-y-4">
          {policies.map((policy) => (
            <div
              key={Number(policy.policyId)}
              className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Policy #{Number(policy.policyId)}
                  </h3>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded">
                      保单ID: {Number(policy.policyId)}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(Number(policy.policyId).toString());
                        alert(`保单ID ${Number(policy.policyId)} 已复制到剪贴板！`);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800 underline"
                      title="复制保单ID"
                    >
                      📋 复制
                    </button>
                  </div>
                  <p className="text-sm text-gray-900 mt-1">{policy.locationId}</p>
                </div>
                <div className="flex gap-2">
                  {policy.isActive && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      Active
                    </span>
                  )}
                  {policy.hasClaimed && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      Claimed
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-900 font-medium">Coverage Amount</p>
                  <p className="font-semibold text-gray-900">{formatEther(policy.coverageAmount)} ETH</p>
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium">Premium Paid</p>
                  <p className="font-semibold text-gray-900">{formatEther(policy.premium)} ETH</p>
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium">Start Date</p>
                  <p className="font-semibold text-gray-900">{formatDate(policy.startDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium">End Date</p>
                  <p className="font-semibold text-gray-900">{formatDate(policy.endDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium">Required Dry Days</p>
                  <p className="font-semibold text-gray-900">{Number(policy.requiredDryDays)} days</p>
                </div>
                <div>
                  <p className="text-sm text-gray-900 font-medium">Max Rainfall</p>
                  <p className="font-semibold text-gray-900">
                    {Number(policy.maxRainfall) / 100} mm
                  </p>
                </div>
              </div>

              {policy.hasClaimed && (
                <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                  <p className="text-sm text-blue-800">
                    <strong>Claim Amount:</strong> {formatEther(policy.claimAmount)} ETH
                  </p>
                </div>
              )}

              {policy.isActive && !policy.hasClaimed && (
                <button
                  onClick={() => handleProcessClaim(policy.policyId)}
                  disabled={processingClaim === Number(policy.policyId)}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {processingClaim === Number(policy.policyId)
                    ? "Processing..."
                    : "Process Claim"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


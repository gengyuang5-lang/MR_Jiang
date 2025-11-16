"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { connectWallet, getInsuranceContract } from "@/lib/web3";
import LocationMapPicker from "./LocationMapPicker";

interface PolicyFormData {
  locationId: string;
  coverageAmount: string;
  duration: number;
  requiredDryDays: number;
  maxRainfall: number;
}

export default function CreatePolicy() {
  const [formData, setFormData] = useState<PolicyFormData>({
    locationId: "",
    coverageAmount: "0.2",
    duration: 30,
    requiredDryDays: 15,
    maxRainfall: 100,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsCreating(true);

    try {
      // Check if contract address is configured
      const { CONTRACT_ADDRESSES } = await import("@/lib/contracts");
      if (!CONTRACT_ADDRESSES.INSURANCE || CONTRACT_ADDRESSES.INSURANCE === "") {
        throw new Error(
          "合约地址未配置！\n\n请按照以下步骤操作：\n1. 在 frontend 目录下创建 .env.local 文件\n2. 添加合约地址：NEXT_PUBLIC_INSURANCE_ADDRESS=你的合约地址\n3. 重新启动开发服务器 (npm run dev)\n\n如果您还没有部署合约，请先运行: npm run deploy:sepolia"
        );
      }

      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);

      const coverageAmountWei = ethers.parseEther(formData.coverageAmount);
      const durationSeconds = formData.duration * 24 * 60 * 60;

      // Calculate premium (5% default rate)
      const premiumRate = await insuranceContract.premiumRate();
      const premium = (coverageAmountWei * premiumRate) / BigInt(10000);

      // Create policy
      const tx = await insuranceContract.createPolicy(
        formData.locationId,
        coverageAmountWei,
        durationSeconds,
        formData.requiredDryDays,
        formData.maxRainfall,
        { value: premium }
      );

      setSuccess(`Transaction submitted! Hash: ${tx.hash}`);
      const receipt = await tx.wait();
      
      // Parse policy ID from event logs
      let policyId: bigint | null = null;
      if (receipt && receipt.logs) {
        const contractInterface = insuranceContract.interface;
        for (const log of receipt.logs) {
          try {
            const parsedLog = contractInterface.parseLog({
              topics: log.topics as string[],
              data: log.data,
            });
            if (parsedLog && parsedLog.name === "PolicyCreated") {
              policyId = parsedLog.args.policyId as bigint;
              break;
            }
          } catch (e) {
            // Skip logs that don't match
          }
        }
      }
      
      if (policyId !== null) {
        setSuccess(`✅ 保单创建成功！\n保单ID: ${policyId.toString()}\n交易哈希: ${tx.hash}\n\n提示: 请刷新页面查看您的保单列表，或前往"测试面板"使用保单ID进行理赔`);
      } else {
        setSuccess(`Policy created successfully! Transaction: ${tx.hash}\n\n提示: 请刷新页面在"My Policies"列表中查看您的保单ID`);
      }

      // Reset form
      setFormData({
        locationId: "",
        coverageAmount: "0.2",
        duration: 30,
        requiredDryDays: 15,
        maxRainfall: 100,
      });
    } catch (err: any) {
      console.error("Error creating policy:", err);
      const errorMessage = err.message || err.reason || "Failed to create policy";
      let friendlyMessage = errorMessage;
      
      if (errorMessage.includes("Insufficient pool balance")) {
        friendlyMessage = `❌ 资金池余额不足\n\n保险资金池没有足够的资金来支持理赔。\n\n解决方案：\n1. 点击右上角"🧪 测试面板"\n2. 在"资金池管理"区域向资金池充值\n3. 建议至少充值 2 ETH\n4. 充值完成后返回此页面重新创建保单`;
      }
      
      setError(friendlyMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Create New Policy</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">
            Select Location
          </label>
          <LocationMapPicker
            onLocationSelect={(locationId, lat, lng) => {
              // 自动填充 Location ID
              setFormData((prev) => ({ ...prev, locationId }));
            }}
          />
          <div className="mt-3">
            <label className="block text-sm font-semibold text-gray-900 mb-1">
              Location ID <span className="text-xs text-gray-700 font-medium">(自动填充或手动输入)</span>
            </label>
            <input
              type="text"
              value={formData.locationId}
              onChange={(e) =>
                setFormData({ ...formData, locationId: e.target.value })
              }
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm ${
                formData.locationId
                  ? "border-green-300 bg-green-50 text-gray-900"
                  : "border-gray-300 text-gray-700"
              }`}
              required
              placeholder="点击地图选择位置，或手动输入 (例如: LAT_40.7128_LON_-74.0060)"
            />
            {formData.locationId && (
              <p className="mt-1 text-sm font-semibold text-green-800 flex items-center">
                <span className="mr-1">✓</span>
                位置已选择: {formData.locationId}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">
            Coverage Amount (ETH)
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="2"
            value={formData.coverageAmount}
            onChange={(e) =>
              setFormData({ ...formData, coverageAmount: e.target.value })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              formData.coverageAmount ? "text-gray-900" : "text-gray-700"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">
            Policy Duration (days)
          </label>
          <input
            type="number"
            min="30"
            max="365"
            value={formData.duration}
            onChange={(e) =>
              setFormData({ ...formData, duration: parseInt(e.target.value) })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              formData.duration ? "text-gray-900" : "text-gray-700"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">
            Required Consecutive Dry Days
          </label>
          <input
            type="number"
            min="1"
            value={formData.requiredDryDays}
            onChange={(e) =>
              setFormData({
                ...formData,
                requiredDryDays: parseInt(e.target.value),
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              formData.requiredDryDays ? "text-gray-900" : "text-gray-700"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">
            Max Rainfall (mm × 100, e.g., 100 = 1mm)
          </label>
          <input
            type="number"
            min="0"
            value={formData.maxRainfall}
            onChange={(e) =>
              setFormData({
                ...formData,
                maxRainfall: parseInt(e.target.value),
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              formData.maxRainfall ? "text-gray-900" : "text-gray-700"
            }`}
            required
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            <div className="font-semibold mb-2">⚠️ 错误</div>
            <div className="whitespace-pre-line text-sm">{error}</div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isCreating}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isCreating ? "Creating Policy..." : "Create Policy"}
        </button>
      </form>
    </div>
  );
}


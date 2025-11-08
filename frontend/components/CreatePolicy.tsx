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
    coverageAmount: "1",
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
      await tx.wait();
      setSuccess(`Policy created successfully! Transaction: ${tx.hash}`);

      // Reset form
      setFormData({
        locationId: "",
        coverageAmount: "1",
        duration: 30,
        requiredDryDays: 15,
        maxRainfall: 100,
      });
    } catch (err: any) {
      console.error("Error creating policy:", err);
      setError(err.message || "Failed to create policy");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Create New Policy</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Location
          </label>
          <LocationMapPicker
            onLocationSelect={(locationId, lat, lng) => {
              // 自动填充 Location ID
              setFormData((prev) => ({ ...prev, locationId }));
            }}
          />
          <div className="mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location ID <span className="text-xs text-gray-500">(自动填充或手动输入)</span>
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
                  : "border-gray-300 text-gray-500"
              }`}
              required
              placeholder="点击地图选择位置，或手动输入 (例如: LAT_40.7128_LON_-74.0060)"
            />
            {formData.locationId && (
              <p className="mt-1 text-xs text-green-600 flex items-center">
                <span className="mr-1">✓</span>
                位置已选择: {formData.locationId}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Coverage Amount (ETH)
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="100"
            value={formData.coverageAmount}
            onChange={(e) =>
              setFormData({ ...formData, coverageAmount: e.target.value })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              formData.coverageAmount ? "text-gray-900" : "text-gray-500"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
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
              formData.duration ? "text-gray-900" : "text-gray-500"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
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
              formData.requiredDryDays ? "text-gray-900" : "text-gray-500"
            }`}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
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
              formData.maxRainfall ? "text-gray-900" : "text-gray-500"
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


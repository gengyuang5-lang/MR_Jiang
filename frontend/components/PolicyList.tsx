"use client";

import { useState, useEffect } from "react";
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

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      if (typeof window.ethereum === "undefined") return;

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();
      if (accounts.length === 0) {
        setLoading(false);
        return;
      }

      setAccount(accounts[0].address);
      const signer = await provider.getSigner();
      const insuranceContract = getInsuranceContract(signer);

      const policyIds = await insuranceContract.getUserPolicies(accounts[0].address);
      const policyPromises = policyIds.map((id: bigint) =>
        insuranceContract.getPolicy(id)
      );
      const policyData = await Promise.all(policyPromises);

      setPolicies(policyData);
    } catch (error) {
      console.error("Error loading policies:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessClaim = async (policyId: bigint) => {
    setProcessingClaim(Number(policyId));
    try {
      const { signer } = await connectWallet();
      const insuranceContract = getInsuranceContract(signer);

      const tx = await insuranceContract.processClaim(policyId);
      await tx.wait();

      alert(`Claim processed successfully! Transaction: ${tx.hash}`);
      loadPolicies(); // Reload policies
    } catch (error: any) {
      console.error("Error processing claim:", error);
      alert(error.message || "Failed to process claim");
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

  if (loading) {
    return <div className="text-center py-8">Loading policies...</div>;
  }

  if (!account) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please connect your wallet to view policies
      </div>
    );
  }

  if (policies.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No policies found. Create your first policy above!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold mb-4">My Policies</h2>
      {policies.map((policy) => (
        <div
          key={Number(policy.policyId)}
          className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold">
                Policy #{Number(policy.policyId)}
              </h3>
              <p className="text-sm text-gray-600">{policy.locationId}</p>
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
              <p className="text-sm text-gray-600">Coverage Amount</p>
              <p className="font-semibold">{formatEther(policy.coverageAmount)} ETH</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Premium Paid</p>
              <p className="font-semibold">{formatEther(policy.premium)} ETH</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Start Date</p>
              <p className="font-semibold">{formatDate(policy.startDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">End Date</p>
              <p className="font-semibold">{formatDate(policy.endDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Required Dry Days</p>
              <p className="font-semibold">{Number(policy.requiredDryDays)} days</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Max Rainfall</p>
              <p className="font-semibold">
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
  );
}


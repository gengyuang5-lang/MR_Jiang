"use client";

import WalletConnect from "@/components/WalletConnect";
import CreatePolicy from "@/components/CreatePolicy";
import PolicyList from "@/components/PolicyList";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🌾 AgriChain Insurance
              </h1>
              <p className="text-sm text-gray-800">
                Blockchain-based Agricultural Weather Insurance
              </p>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="/test"
                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
              >
                🧪 测试面板
              </a>
              <WalletConnect />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Protect Your Crops with Smart Insurance
          </h2>
          <p className="text-gray-800">
            Automated, transparent, and affordable weather insurance powered by
            blockchain technology. Get instant payouts when weather conditions
            trigger your policy.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <CreatePolicy />
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">How It Works</h3>
            <ol className="space-y-3 text-gray-800">
              <li className="flex items-start">
                <span className="font-bold text-blue-600 mr-2">1.</span>
                <span>
                  Create a policy by selecting your location, coverage amount,
                  and weather trigger conditions
                </span>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-blue-600 mr-2">2.</span>
                <span>
                  Pay your premium using ETH or stablecoins. Premiums are pooled
                  to share risk across all policyholders
                </span>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-blue-600 mr-2">3.</span>
                <span>
                  Weather data is continuously monitored by our Oracle network
                </span>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-blue-600 mr-2">4.</span>
                <span>
                  When trigger conditions are met (e.g., 15 consecutive dry
                  days), your claim is automatically processed and paid
                </span>
              </li>
            </ol>
          </div>
        </div>

        <div>
          <PolicyList />
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-800">
            AgriChain Insurance - Built on Ethereum Sepolia Testnet | CDS528
            Group Project
          </p>
        </div>
      </footer>
    </div>
  );
}

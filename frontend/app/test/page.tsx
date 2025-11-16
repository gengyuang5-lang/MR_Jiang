"use client";

import WalletConnect from "@/components/WalletConnect";
import TestPanel from "@/components/TestPanel";
import Link from "next/link";

export default function TestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🧪 测试面板 - AgriChain Insurance
              </h1>
              <p className="text-sm text-gray-800">
                测试和调试保险合约功能
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                返回主页
              </Link>
              <WalletConnect />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-2">⚠️ 测试面板说明</h3>
          <ul className="text-sm text-yellow-900 space-y-1">
            <li>• 此页面用于测试和调试保险合约的各项功能</li>
            <li>• 管理员功能仅限合约所有者使用</li>
            <li>• 更新天气数据需要授权预言机权限</li>
            <li>• 触发理赔前请确保天气条件满足保单要求</li>
          </ul>
        </div>

        <TestPanel />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-800">
            AgriChain Insurance - Test Panel | CDS528 Group Project
          </p>
        </div>
      </footer>
    </div>
  );
}


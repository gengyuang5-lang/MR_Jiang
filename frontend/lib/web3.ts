import { ethers } from "ethers";
import { CONTRACT_ADDRESSES, INSURANCE_ABI, WEATHER_ORACLE_ABI, INSURANCE_POOL_ABI } from "./contracts";

export async function connectWallet() {
  if (typeof window.ethereum !== "undefined") {
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      return { provider, signer };
    } catch (error) {
      console.error("Error connecting wallet:", error);
      throw error;
    }
  } else {
    throw new Error("MetaMask is not installed");
  }
}

export function getProvider() {
  if (typeof window.ethereum !== "undefined") {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return null;
}

export async function getSigner() {
  const provider = getProvider();
  if (provider) {
    return await provider.getSigner();
  }
  return null;
}

export function getInsuranceContract(signer: ethers.Signer) {
  if (!CONTRACT_ADDRESSES.INSURANCE || CONTRACT_ADDRESSES.INSURANCE === "") {
    throw new Error(
      "合约地址未配置。请先在 .env.local 文件中配置 NEXT_PUBLIC_INSURANCE_ADDRESS，然后重新启动开发服务器。"
    );
  }
  return new ethers.Contract(
    CONTRACT_ADDRESSES.INSURANCE,
    INSURANCE_ABI,
    signer
  );
}

export function getWeatherOracleContract(signer: ethers.Signer) {
  if (!CONTRACT_ADDRESSES.WEATHER_ORACLE || CONTRACT_ADDRESSES.WEATHER_ORACLE === "") {
    throw new Error(
      "天气预言机合约地址未配置。请先在 .env.local 文件中配置 NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS，然后重新启动开发服务器。"
    );
  }
  return new ethers.Contract(
    CONTRACT_ADDRESSES.WEATHER_ORACLE,
    WEATHER_ORACLE_ABI,
    signer
  );
}

export function getInsurancePoolContract(signer: ethers.Signer) {
  if (!CONTRACT_ADDRESSES.INSURANCE_POOL || CONTRACT_ADDRESSES.INSURANCE_POOL === "") {
    throw new Error(
      "保险资金池合约地址未配置。请先在 .env.local 文件中配置 NEXT_PUBLIC_INSURANCE_POOL_ADDRESS，然后重新启动开发服务器。"
    );
  }
  return new ethers.Contract(
    CONTRACT_ADDRESSES.INSURANCE_POOL,
    INSURANCE_POOL_ABI,
    signer
  );
}

export async function switchToSepolia() {
  if (typeof window.ethereum !== "undefined") {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia chainId
      });
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0xaa36a7",
                chainName: "Sepolia",
                rpcUrls: ["https://rpc.sepolia.org"],
                nativeCurrency: {
                  name: "ETH",
                  symbol: "ETH",
                  decimals: 18,
                },
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });
        } catch (addError) {
          console.error("Error adding Sepolia network:", addError);
        }
      }
    }
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any;
  }
}


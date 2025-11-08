# 使用 Remix 部署合约指南

## 为什么使用 Remix？

✅ **优点：**
- 无需配置本地环境
- 直接在浏览器中操作
- 避免网络超时问题
- 界面友好，易于使用

⚠️ **注意：**
- 需要手动复制合约代码
- 需要逐个部署合约（按顺序）
- 需要手动记录合约地址

## 部署步骤

### 1. 打开 Remix IDE

访问：https://remix.ethereum.org/

### 2. 创建合约文件

在 Remix 中创建以下文件结构：

```
contracts/
  ├── AGRI_Token.sol
  ├── InsurancePool.sol
  ├── WeatherOracleConsumer.sol
  └── AgriChainInsurance.sol
```

**操作步骤：**
1. 点击左侧文件浏览器中的 `contracts` 文件夹
2. 点击 "Create New File" 图标
3. 创建上述 4 个文件
4. 将项目中的合约代码复制到对应文件

### 3. 安装 OpenZeppelin 依赖

在 Remix 中：
1. 点击左侧的 "File Explorer"
2. 在 `contracts` 文件夹下，右键点击空白处
3. 选择 "New Folder"，命名为 `@openzeppelin`
4. 在 `@openzeppelin` 下创建 `contracts` 文件夹
5. 或者使用 Remix 的依赖管理器：
   - 点击左侧 "Solidity Compiler"
   - 在 "Advanced Configurations" 中配置

**更简单的方法：**
在 Remix 中，可以直接使用 GitHub 导入：
1. 点击 "GitHub" 图标
2. 输入：`OpenZeppelin/openzeppelin-contracts`
3. 选择版本并导入

### 4. 编译合约

**按顺序编译：**

1. **编译 AGRI_Token.sol**
   - 选择编译器版本：0.8.20
   - 点击 "Compile AGRI_Token.sol"

2. **编译 WeatherOracleConsumer.sol**
   - 点击 "Compile WeatherOracleConsumer.sol"

3. **编译 InsurancePool.sol**
   - 点击 "Compile InsurancePool.sol"

4. **编译 AgriChainInsurance.sol**
   - 点击 "Compile AgriChainInsurance.sol"

### 5. 部署合约（按顺序）

**重要：必须按顺序部署！**

#### 步骤 1: 部署 AGRI_Token

1. 点击左侧 "Deploy & Run Transactions"
2. 环境选择：`Injected Provider - MetaMask`
3. 确保 MetaMask 连接到 Sepolia 测试网
4. 选择合约：`AGRI_Token`
5. 在构造函数参数中填入：`你的钱包地址`（作为 initialOwner）
6. 点击 "Deploy"
7. 在 MetaMask 中确认交易
8. **记录合约地址**（在 "Deployed Contracts" 下可以看到）

#### 步骤 2: 部署 WeatherOracleConsumer

1. 选择合约：`WeatherOracleConsumer`
2. 构造函数参数：`你的钱包地址`（作为 initialOwner）
3. 点击 "Deploy"
4. 确认交易
5. **记录合约地址**

#### 步骤 3: 部署 InsurancePool

1. 选择合约：`InsurancePool`
2. 构造函数参数：`你的钱包地址`（作为 initialOwner）
3. 点击 "Deploy"
4. 确认交易
5. **记录合约地址**

#### 步骤 4: 部署 AgriChainInsurance（主合约）

1. 选择合约：`AgriChainInsurance`
2. 构造函数参数（按顺序）：
   - `InsurancePool 的地址`（步骤3记录的地址）
   - `WeatherOracleConsumer 的地址`（步骤2记录的地址）
   - `你的钱包地址`（作为 initialOwner）
3. 点击 "Deploy"
4. 确认交易
5. **记录合约地址**

#### 步骤 5: 配置 InsurancePool

部署完主合约后，需要设置 InsurancePool 的保险合约地址：

1. 在 "Deployed Contracts" 下找到 `InsurancePool`
2. 展开合约
3. 找到 `setInsuranceContract` 函数
4. 输入参数：`AgriChainInsurance 的地址`（步骤4记录的地址）
5. 点击 "transact"
6. 在 MetaMask 中确认

### 6. 记录所有合约地址

部署完成后，您应该有以下地址：

```
AGRI Token: 0x...
Weather Oracle: 0x...
Insurance Pool: 0x...
AgriChain Insurance: 0x...
```

### 7. 配置前端

在 `frontend` 目录下创建 `.env.local` 文件：

```env
NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...（步骤1的地址）
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...（步骤3的地址）
NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...（步骤2的地址）
NEXT_PUBLIC_INSURANCE_ADDRESS=0x...（步骤4的地址）
```

### 8. 重启前端服务器

```bash
cd frontend
npm run dev
```

## 常见问题

### Q: 如何确认 MetaMask 连接到 Sepolia？
A: 在 MetaMask 中，点击网络名称，选择 "Sepolia test network"

### Q: 部署失败，提示 gas 不足？
A: 确保账户有足够的 Sepolia ETH（至少 0.5 ETH）

### Q: 找不到 OpenZeppelin 合约？
A: 可以使用 Remix 的 GitHub 导入功能，或手动复制 OpenZeppelin 合约

### Q: 如何查看合约地址？
A: 部署后，在 "Deployed Contracts" 下可以看到合约，地址显示在合约名称旁边

## 需要帮助？

如果遇到问题：
1. 检查 MetaMask 是否连接到 Sepolia
2. 确保账户有足够的 ETH
3. 检查合约编译是否有错误
4. 确认构造函数参数顺序正确

---

**部署完成后，告诉我合约地址，我会帮您配置前端！** 🚀


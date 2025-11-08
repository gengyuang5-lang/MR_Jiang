# Remix 快速部署指南

## 🚀 5步完成部署

### 步骤 1: 打开 Remix 并准备环境

1. 访问：**https://remix.ethereum.org/**
2. 确保 MetaMask 已安装并连接到 **Sepolia 测试网**
3. 确保账户有足够的 Sepolia ETH（至少 0.5 ETH）

### 步骤 2: 创建合约文件

在 Remix 左侧文件浏览器中：

1. 点击 `contracts` 文件夹
2. 创建以下 4 个文件（点击 "Create New File"）：
   - `AGRI_Token.sol`
   - `WeatherOracleConsumer.sol`
   - `InsurancePool.sol`
   - `AgriChainInsurance.sol`

3. **复制合约代码**：
   - 从项目中的 `contracts/` 目录复制每个合约的完整代码
   - 粘贴到 Remix 对应的文件中

### 步骤 3: 安装 OpenZeppelin 依赖

**方法 1（推荐）：使用 GitHub 导入**

1. 在 Remix 左侧，点击 "GitHub" 图标
2. 输入：`OpenZeppelin/openzeppelin-contracts`
3. 选择版本：`v5.0.0` 或最新版本
4. 点击导入

**方法 2：使用 npm 导入**

在 Remix 的 "Solidity Compiler" 中：
- 启用 "Auto compile"
- Remix 会自动处理 OpenZeppelin 导入

### 步骤 4: 编译合约

1. 点击左侧 "Solidity Compiler"
2. 选择编译器版本：**0.8.20**
3. 启用 "Auto compile"
4. 检查是否有编译错误（应该没有）

### 步骤 5: 部署合约（按顺序！）

**⚠️ 重要：必须按顺序部署！**

#### 5.1 部署 AGRI_Token

1. 点击 "Deploy & Run Transactions"
2. 环境选择：**Injected Provider - MetaMask**
3. 选择合约：**AGRI_Token**
4. 构造函数参数：输入 **您的钱包地址**（作为 initialOwner）
5. 点击 "Deploy"
6. MetaMask 弹出时，点击 "确认"
7. **📝 记录合约地址**（在 "Deployed Contracts" 下）

#### 5.2 部署 WeatherOracleConsumer

1. 选择合约：**WeatherOracleConsumer**
2. 构造函数参数：**您的钱包地址**
3. 点击 "Deploy" 并确认
4. **📝 记录合约地址**

#### 5.3 部署 InsurancePool

1. 选择合约：**InsurancePool**
2. 构造函数参数：**您的钱包地址**
3. 点击 "Deploy" 并确认
4. **📝 记录合约地址**

#### 5.4 部署 AgriChainInsurance（主合约）

1. 选择合约：**AgriChainInsurance**
2. 构造函数参数（按顺序，用逗号分隔）：
   ```
   InsurancePool的地址, WeatherOracleConsumer的地址, 您的钱包地址
   ```
   例如：
   ```
   0x123..., 0x456..., 0x789...
   ```
3. 点击 "Deploy" 并确认
4. **📝 记录合约地址**

#### 5.5 配置 InsurancePool

1. 在 "Deployed Contracts" 下找到 **InsurancePool**
2. 展开合约，找到 `setInsuranceContract` 函数
3. 输入参数：**AgriChainInsurance 的地址**（步骤 5.4 记录的）
4. 点击 "transact" 并确认

### 步骤 6: 记录所有地址

部署完成后，您应该有 4 个地址：

```
AGRI Token: 0x...
Weather Oracle: 0x...
Insurance Pool: 0x...
AgriChain Insurance: 0x...
```

### 步骤 7: 配置前端

1. 在 `frontend` 目录下创建 `.env.local` 文件
2. 添加以下内容（替换为您的实际地址）：

```env
NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...
NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_ADDRESS=0x...
```

3. 保存文件
4. 重启前端服务器（如果正在运行）

## ✅ 完成！

现在您可以：
- 刷新浏览器页面
- 错误提示应该消失
- 可以正常创建保单了！

## 🆘 遇到问题？

### 编译错误？
- 检查 OpenZeppelin 是否正确导入
- 确保编译器版本是 0.8.20
- 检查合约代码是否完整复制

### 部署失败？
- 检查 MetaMask 是否连接到 Sepolia
- 确保账户有足够的 ETH
- 检查构造函数参数是否正确

### 找不到合约地址？
- 在 "Deployed Contracts" 下查看
- 地址显示在合约名称旁边
- 也可以点击合约查看详情

---

**部署完成后，告诉我合约地址，我会帮您配置前端！** 🎉


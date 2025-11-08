# AgriChain Insurance - 基于区块链的农业天气参数保险平台

## 项目概述

AgriChain Insurance 是一个基于区块链的、自动化的农业天气保险平台，为农户提供透明、快速、可负担的风险保障。利用智能合约和Oracle，在预设天气条件（如连续15天无降水）被触发时，实现无需申请的自动理赔。

## 核心特性

- ✅ **参数化保险**: 基于客观天气数据（温度、降雨量）自动理赔
- ✅ **自动理赔**: 当Oracle数据满足理赔条件时，自动向农户支付赔款
- ✅ **资金池管理**: 所有保费进入共享资金池，分散风险
- ✅ **透明可信**: 所有交易和理赔记录在区块链上公开可查
- ✅ **用户友好**: 现代化的Web界面，方便用户与合约交互

## 技术架构

### 智能合约

- **AgriChainInsurance.sol**: 主合约，处理保单核心逻辑
- **InsurancePool.sol**: 管理保费和赔付的资金池合约
- **WeatherOracleConsumer.sol**: 消费链下天气数据的Oracle客户端合约
- **AGRI_Token.sol**: ERC20代币，用于治理或支付费用

### 前端

- **框架**: Next.js 16 + React 19 + TypeScript
- **样式**: Tailwind CSS
- **Web3**: ethers.js
- **钱包**: MetaMask集成

### 区块链网络

- **测试网**: Ethereum Sepolia Testnet
- **链ID**: 11155111

## 项目结构

```
.
├── contracts/              # Solidity智能合约
│   ├── AgriChainInsurance.sol
│   ├── InsurancePool.sol
│   ├── WeatherOracleConsumer.sol
│   └── AGRI_Token.sol
├── scripts/                # 部署脚本
│   └── deploy.js
├── test/                   # 测试文件
│   └── AgriChainInsurance.test.js
├── frontend/               # Next.js前端应用
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
├── hardhat.config.js       # Hardhat配置
└── package.json            # 项目依赖
```

## 快速开始

### 前置要求

- Node.js 18+ 
- npm 或 yarn
- MetaMask 浏览器扩展
- Sepolia测试网ETH（用于部署和测试）

### 安装依赖

```bash
# 安装智能合约依赖
npm install

# 安装前端依赖
cd frontend
npm install
```

### 配置环境变量

1. 复制 `.env.example` 为 `.env`:
```bash
cp .env.example .env
```

2. 在 `.env` 文件中填入：
   - `SEPOLIA_RPC_URL`: Sepolia RPC端点
   - `PRIVATE_KEY`: 部署账户私钥
   - `ETHERSCAN_API_KEY`: Etherscan API密钥（用于验证合约）

3. 前端环境变量（`frontend/.env.local`）：
   - 部署合约后，填入合约地址

### 编译合约

```bash
npm run compile
```

### 运行测试

```bash
npm test
```

### 部署合约

```bash
# 部署到Sepolia测试网
npm run deploy:sepolia
```

部署成功后，会输出所有合约地址。将这些地址填入 `frontend/.env.local`。

### 运行前端

```bash
cd frontend
npm run dev
```

访问 http://localhost:3000

## 使用指南

### 创建保单

1. 连接MetaMask钱包（确保切换到Sepolia测试网）
2. 填写保单信息：
   - **Location ID**: 位置标识符（格式：`LAT_40.7128_LON_-74.0060`）
   - **Coverage Amount**: 保障金额（ETH）
   - **Policy Duration**: 保单期限（天数）
   - **Required Dry Days**: 触发理赔所需的连续干旱天数
   - **Max Rainfall**: 最大降雨量阈值（mm × 100）
3. 点击"Create Policy"并确认交易
4. 支付保费（通常为保障金额的5%）

### 查看保单

在"My Policies"部分可以查看：
- 所有已创建的保单
- 保单状态（活跃/已理赔）
- 保单详情（保障金额、期限、触发条件等）

### 处理理赔

当天气条件满足理赔条件时：
1. 点击保单卡片上的"Process Claim"按钮
2. 确认交易
3. 理赔金额将自动转入您的钱包

### 更新天气数据（测试用）

在测试环境中，可以使用授权账户更新天气数据：

```javascript
// 在Hardhat console或脚本中
const weatherOracle = await ethers.getContractAt("WeatherOracleConsumer", ORACLE_ADDRESS);
await weatherOracle.updateWeatherData(
  "LAT_40.7128_LON_-74.0060",  // locationId
  3000,  // temperature (30.00°C)
  50,    // rainfall (0.50mm)
  20     // consecutiveDryDays (20 days)
);
```

## 合约功能说明

### AgriChainInsurance

- `createPolicy()`: 创建新保单
- `cancelPolicy()`: 取消保单（仅限保单开始前）
- `processClaim()`: 处理理赔（任何人都可调用）
- `getPolicy()`: 查询保单详情
- `getUserPolicies()`: 获取用户的所有保单
- `canClaim()`: 检查保单是否可以理赔

### InsurancePool

- `depositPremium()`: 存入保费
- `payClaim()`: 支付理赔（仅保险合约可调用）
- `withdrawReserves()`: 提取超额储备（仅所有者）
- `getReserveRatio()`: 获取当前储备比率

### WeatherOracleConsumer

- `updateWeatherData()`: 更新天气数据（仅授权Oracle）
- `getWeatherData()`: 获取天气数据
- `checkClaimCondition()`: 检查理赔条件是否满足

## 项目组成员分工

- **前端总体设计**: UI界面设计/钱包流程、用户测试
- **后端集成工程师**: Oracles, Web3集成
- **智能合约负责人**: Solidity开发
- **PPT以及项目书制作**: 文档和演示材料

## 创新点

1. **参数化保险**: 基于客观数据（温度、降雨量）自动理赔，无需人工审核
2. **分级资金池**: 不同风险等级对应不同保费率（可扩展）
3. **社区治理**: 重大争议理赔可由持币者投票决定（可扩展）

## 安全注意事项

⚠️ **这是测试版本，请勿在主网使用真实资金！**

- 合约尚未经过专业审计
- 仅在测试网部署和测试
- 生产环境使用前需要进行完整的安全审计

## 开发路线图

- [ ] 集成Chainlink Data Feeds获取真实天气数据
- [ ] 实现分级保费率系统
- [ ] 添加社区治理功能
- [ ] 支持多种支付代币（USDC, DAI等）
- [ ] 移动端应用
- [ ] 多链部署（Polygon, BSC等）

## 许可证

MIT License

## 联系方式

CDS528 Group Project - AgriChain Insurance

---

**注意**: 本项目仅用于教育和演示目的。在生产环境使用前，请进行完整的安全审计和测试。


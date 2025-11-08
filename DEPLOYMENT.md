# 部署指南 (Deployment Guide)

## 智能合约部署

### 1. 准备环境

确保已安装所有依赖：
```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件并填入以下信息：

```env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key_here
```

**重要**: 
- 不要将 `.env` 文件提交到Git
- 确保账户有足够的Sepolia ETH用于部署（建议至少0.5 ETH）

### 3. 获取Sepolia测试网ETH

访问以下水龙头获取测试ETH：
- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia
- https://www.alchemy.com/faucets/ethereum-sepolia

### 4. 编译合约

```bash
npm run compile
```

### 5. 部署合约

```bash
npm run deploy:sepolia
```

部署脚本会按以下顺序部署：
1. AGRI_Token
2. WeatherOracleConsumer
3. InsurancePool
4. AgriChainInsurance

部署完成后，会输出所有合约地址，类似：

```
=== Deployment Summary ===
AGRI Token: 0x...
Weather Oracle: 0x...
Insurance Pool: 0x...
AgriChain Insurance: 0x...
```

### 6. 验证合约（可选）

如果配置了 `ETHERSCAN_API_KEY`，部署脚本会自动验证合约。也可以手动验证：

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## 前端部署

### 1. 配置合约地址

在 `frontend/.env.local` 文件中填入部署的合约地址：

```env
NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...
NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_ADDRESS=0x...
```

### 2. 本地运行

```bash
cd frontend
npm run dev
```

访问 http://localhost:3000

### 3. 生产构建

```bash
cd frontend
npm run build
npm start
```

### 4. 部署到Vercel（推荐）

1. 将代码推送到GitHub
2. 在Vercel中导入项目
3. 配置环境变量（合约地址）
4. 部署

## 测试流程

### 1. 连接钱包

- 安装MetaMask浏览器扩展
- 切换到Sepolia测试网
- 连接钱包到应用

### 2. 创建测试保单

1. 填写保单信息
2. 确认交易
3. 等待交易确认

### 3. 更新天气数据（测试用）

使用Hardhat console或编写脚本：

```javascript
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  const oracle = await ethers.getContractAt(
    "WeatherOracleConsumer",
    "YOUR_ORACLE_ADDRESS"
  );
  
  await oracle.updateWeatherData(
    "LAT_40.7128_LON_-74.0060",  // locationId
    3000,  // temperature: 30.00°C
    50,    // rainfall: 0.50mm
    20     // consecutiveDryDays: 20 days
  );
  
  console.log("Weather data updated!");
}

main();
```

### 4. 触发理赔

当天气数据满足理赔条件时：
1. 在应用中找到对应保单
2. 点击"Process Claim"
3. 确认交易
4. 检查钱包余额变化

## 常见问题

### Q: 部署失败，提示gas不足
A: 确保账户有足够的Sepolia ETH，建议至少0.5 ETH

### Q: 前端无法连接合约
A: 检查：
- MetaMask是否切换到Sepolia测试网
- `.env.local` 中的合约地址是否正确
- 合约是否已成功部署

### Q: 理赔失败
A: 检查：
- 天气数据是否满足理赔条件
- 资金池是否有足够余额
- 保单是否在有效期内

### Q: 如何获取真实天气数据？
A: 生产环境应集成：
- Chainlink Data Feeds
- Chainlink Functions
- 或其他可信的天气数据API

## 安全建议

1. **测试网部署**: 仅在测试网部署和测试
2. **私钥安全**: 永远不要泄露私钥
3. **合约审计**: 生产环境使用前进行专业审计
4. **访问控制**: 确保Oracle节点安全可靠
5. **资金管理**: 合理设置资金池储备比率

## 下一步

- [ ] 集成Chainlink获取真实天气数据
- [ ] 添加更多测试用例
- [ ] 优化gas费用
- [ ] 实现前端错误处理
- [ ] 添加交易状态提示
- [ ] 实现保单历史记录


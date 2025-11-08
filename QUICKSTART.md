# 快速开始指南 (Quick Start Guide)

## 5分钟快速体验

### 步骤 1: 安装依赖

```bash
# 安装智能合约依赖
npm install

# 安装前端依赖
cd frontend
npm install
cd ..
```

### 步骤 2: 配置环境

1. 复制环境变量文件：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件，填入：
   - `SEPOLIA_RPC_URL`: https://rpc.sepolia.org
   - `PRIVATE_KEY`: 你的钱包私钥（用于部署）
   - `ETHERSCAN_API_KEY`: （可选）用于验证合约

3. 获取Sepolia测试ETH：
   - 访问 https://sepoliafaucet.com/
   - 或 https://faucet.quicknode.com/ethereum/sepolia

### 步骤 3: 部署合约

```bash
npm run compile
npm run deploy:sepolia
```

**重要**: 保存部署输出的合约地址！

### 步骤 4: 配置前端

1. 在 `frontend` 目录创建 `.env.local` 文件：
```bash
cd frontend
touch .env.local
```

2. 填入合约地址：
```env
NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...
NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_ADDRESS=0x...
```

### 步骤 5: 启动前端

```bash
npm run dev
```

访问 http://localhost:3000

### 步骤 6: 测试流程

1. **连接钱包**
   - 点击"Connect Wallet"
   - 在MetaMask中确认连接
   - 确保切换到Sepolia测试网

2. **创建保单**
   - 填写保单信息：
     - Location ID: `LAT_40.7128_LON_-74.0060`
     - Coverage Amount: `1` ETH
     - Duration: `30` days
     - Required Dry Days: `15`
     - Max Rainfall: `100` (1mm)
   - 点击"Create Policy"
   - 在MetaMask中确认交易

3. **更新天气数据（测试）**
   ```bash
   node scripts/updateWeatherData.js \
     <ORACLE_ADDRESS> \
     LAT_40.7128_LON_-74.0060 \
     3000 \
     50 \
     20
   ```

4. **处理理赔**
   - 在"My Policies"中找到保单
   - 点击"Process Claim"
   - 确认交易
   - 检查钱包余额

## 常见问题快速解决

### 问题: MetaMask连接失败
**解决**: 
- 确保MetaMask已安装
- 切换到Sepolia测试网
- 刷新页面重试

### 问题: 交易失败
**解决**:
- 检查账户余额是否充足
- 确认网络是Sepolia
- 检查gas limit设置

### 问题: 无法看到保单
**解决**:
- 确认钱包已连接
- 检查合约地址配置是否正确
- 查看浏览器控制台错误信息

### 问题: 理赔失败
**解决**:
- 确认天气数据已更新
- 检查理赔条件是否满足
- 确认资金池有足够余额

## 下一步

- 阅读 [README.md](README.md) 了解完整功能
- 查看 [DEPLOYMENT.md](DEPLOYMENT.md) 了解详细部署步骤
- 阅读 [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) 了解项目架构

## 获取帮助

如遇问题，请检查：
1. 所有依赖是否已安装
2. 环境变量是否正确配置
3. 合约是否成功部署
4. 网络连接是否正常

祝使用愉快！🚀


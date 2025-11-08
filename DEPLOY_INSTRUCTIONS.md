# 部署合约到 Sepolia 测试网 - 配置说明

## 当前状态

✅ 合约已成功编译  
❌ 需要配置私钥才能部署

## 配置步骤

### 1. 编辑 .env 文件

在项目根目录下，编辑 `.env` 文件，填入以下信息：

```env
# Sepolia Testnet Configuration
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=你的私钥（不要包含0x前缀）
ETHERSCAN_API_KEY=你的Etherscan API密钥（可选，用于验证合约）
```

### 2. 获取私钥

**重要安全提示：**
- ⚠️ 私钥是敏感信息，不要分享给任何人
- ⚠️ 不要将包含真实私钥的 .env 文件提交到 Git
- ⚠️ 建议使用专门的测试账户，不要使用主账户

**如何获取私钥：**
1. 打开 MetaMask
2. 点击账户名称
3. 选择"账户详情"
4. 点击"导出私钥"
5. 输入密码后复制私钥（去掉 0x 前缀）

### 3. 获取 Sepolia 测试网 ETH

部署合约需要支付 gas 费用。从以下水龙头获取免费测试 ETH：

- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia
- https://www.alchemy.com/faucets/ethereum-sepolia

**建议：** 至少获取 0.5 ETH 用于部署和测试

### 4. 部署合约

配置完成后，运行：

```bash
npm run deploy:sepolia
```

### 5. 配置前端

部署成功后，会输出所有合约地址。将这些地址添加到 `frontend/.env.local` 文件：

```env
NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...
NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...
NEXT_PUBLIC_INSURANCE_ADDRESS=0x...
```

然后重启前端开发服务器。

## 示例 .env 文件

```env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
ETHERSCAN_API_KEY=YourEtherscanAPIKeyHere
```

## 部署后输出示例

部署成功后会显示：

```
=== Deployment Summary ===
AGRI Token: 0x1234...
Weather Oracle: 0x5678...
Insurance Pool: 0x9abc...
AgriChain Insurance: 0xdef0...
```

将这些地址复制到 `frontend/.env.local` 文件中。

## 需要帮助？

如果遇到问题：
1. 确保私钥格式正确（64个十六进制字符，无0x前缀）
2. 确保账户有足够的 Sepolia ETH
3. 检查网络连接
4. 查看错误信息中的详细说明

---

配置完成后，告诉我，我会帮您继续部署！


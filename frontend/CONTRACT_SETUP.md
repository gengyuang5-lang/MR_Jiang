# 合约地址配置指南

## 错误提示

如果您看到以下错误：
```
必须正确配置用于合约目标的ENS 名称 (value="", code=UNCONFIGURED_NAME)
```

这表示合约地址尚未配置。

## 解决步骤

### 方法 1: 如果您已经部署了合约

1. **创建环境变量文件**
   
   在 `frontend` 目录下创建 `.env.local` 文件：
   ```bash
   cd frontend
   touch .env.local
   ```

2. **添加合约地址**
   
   编辑 `.env.local` 文件，添加以下内容（替换为您的实际合约地址）：
   ```env
   NEXT_PUBLIC_AGRI_TOKEN_ADDRESS=0x...
   NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=0x...
   NEXT_PUBLIC_WEATHER_ORACLE_ADDRESS=0x...
   NEXT_PUBLIC_INSURANCE_ADDRESS=0x...
   ```

3. **重新启动开发服务器**
   ```bash
   # 停止当前服务器 (Ctrl+C)
   # 然后重新启动
   npm run dev
   ```

### 方法 2: 如果您还没有部署合约

1. **部署合约到 Sepolia 测试网**
   ```bash
   # 在项目根目录
   npm run compile
   npm run deploy:sepolia
   ```

2. **复制部署输出的合约地址**

   部署完成后，会显示类似以下内容：
   ```
   === Deployment Summary ===
   AGRI Token: 0x...
   Weather Oracle: 0x...
   Insurance Pool: 0x...
   AgriChain Insurance: 0x...
   ```

3. **配置环境变量**

   按照方法 1 的步骤，将合约地址添加到 `.env.local` 文件。

4. **重新启动开发服务器**

## 验证配置

配置完成后，刷新浏览器页面。如果配置正确：
- 错误信息应该消失
- 可以正常创建保单
- 表单可以正常提交

## 注意事项

- `.env.local` 文件不会被提交到 Git（已在 .gitignore 中）
- 修改 `.env.local` 后必须重启开发服务器才能生效
- 确保合约地址格式正确（以 0x 开头的 42 个字符）
- 确保合约已部署到 Sepolia 测试网

## 获取测试网 ETH

如果部署合约时提示余额不足，可以从以下水龙头获取 Sepolia ETH：
- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia
- https://www.alchemy.com/faucets/ethereum-sepolia

## 需要帮助？

如果遇到问题，请检查：
1. `.env.local` 文件是否在 `frontend` 目录下
2. 环境变量名称是否正确（必须以 `NEXT_PUBLIC_` 开头）
3. 合约地址格式是否正确
4. 是否已重启开发服务器


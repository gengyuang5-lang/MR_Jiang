# 如何在 Remix 中查找合约完整地址

## 📍 查找地址的位置

在 Remix 的 "Deploy & Run Transactions" 面板中，有一个 "Deployed Contracts" 部分，所有已部署的合约都会显示在这里。

## 🔍 详细步骤

### 步骤 1: 打开 "Deployed Contracts" 部分

1. 在 Remix 左侧，确保 "Deploy & Run Transactions" 面板已打开
2. 向下滚动，找到 **"Deployed Contracts"** 部分
3. 您会看到类似这样的列表：
   ```
   Deployed Contracts 5
   > AGRI_TOKEN AT 0X34A...E0928
   > WEATHERORACLECONSUMER AT 0XC00...85082
   > INSURANCEPOOL AT 0X581...C0D88
   > AGRICHAININSURANCE AT 0X3A6...5CB7E
   ```

### 步骤 2: 查看完整地址

有两种方法查看完整地址：

#### 方法 1: 点击合约名称展开

1. **点击合约名称**（例如：`AGRI_TOKEN AT 0X34A...E0928`）
2. 合约会展开，显示所有可调用的函数
3. **在合约名称下方或顶部，会显示完整的地址**
4. 地址通常以 `0x` 开头，42个字符

#### 方法 2: 从控制台/交易记录中查找

1. 在控制台（Console）区域，找到每个合约的部署交易
2. 每个交易记录中会显示合约地址
3. 查找类似这样的信息：
   ```
   [block:...] from: ... to: AGRI_TOKEN. (constructor)
   ```
   或者
   ```
   Contract deployed at: 0x...
   ```

### 步骤 3: 复制地址

1. **点击地址**（完整地址通常可以点击）
2. 地址会被复制到剪贴板
3. 或者**手动选择并复制**地址文本

## 📋 您需要查找的 4 个合约

根据您之前的部署，需要找到以下合约的完整地址：

1. **AGRI_TOKEN** 
   - 显示为：`AGRI_TOKEN AT 0X34A...E0928`
   - 完整地址应该是：`0x34A...`（后面还有更多字符）

2. **WEATHERORACLECONSUMER**
   - 显示为：`WEATHERORACLECONSUMER AT 0XC00...85082`
   - 完整地址应该是：`0xC00...`（后面还有更多字符）

3. **INSURANCEPOOL**
   - 显示为：`INSURANCEPOOL AT 0X581...C0D88`
   - 完整地址应该是：`0x581...`（后面还有更多字符）

4. **AGRICHAININSURANCE**
   - 显示为：`AGRICHAININSURANCE AT 0X3A6...5CB7E`
   - 完整地址应该是：`0x3A6...`（后面还有更多字符）

## 🎯 快速方法

### 最简单的方法：

1. **在 "Deployed Contracts" 部分**
2. **点击每个合约名称**（例如：`AGRI_TOKEN AT 0X34A...E0928`）
3. **合约展开后，在顶部或合约信息中会显示完整地址**
4. **右键点击地址 → 复制**，或者直接点击地址（如果可点击）

### 从控制台查找：

1. 在控制台区域，向上滚动
2. 查找每个合约的部署交易记录
3. 每个交易记录中通常包含合约地址
4. 查找类似这样的行：
   ```
   Contract deployed at: 0x34ABBdd57fcab43b11A17dCB70E909Ebe03e0928
   ```

## 💡 提示

- 完整地址格式：`0x` + 40个十六进制字符（总共42个字符）
- 例如：`0x34ABBdd57fcab43b11A17dCB70E909Ebe03e0928`
- 如果看到两个 `AGRICHAININSURANCE`，使用最新的那个（通常是列表中的第一个）

## 📝 记录地址的格式

找到地址后，请按以下格式告诉我：

```
AGRI Token: 0x34ABBdd57fcab43b11A17dCB70E909Ebe03e0928
Weather Oracle: 0xc003cbfd1bC0D39Efba163cA2B08DdfbDfc85082
Insurance Pool: 0x5812B9C21d1EE71ea67D78B23Fc45b88738C0d88
AgriChain Insurance: 0x3a6dc2E45fFB1167Eb0a495eA4d9bEE94985cb7e
```

---

**找到地址后，告诉我，我会立即帮您配置前端！** 🚀


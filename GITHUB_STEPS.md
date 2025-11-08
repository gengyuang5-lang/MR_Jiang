# 上传到 GitHub - 快速步骤

## ✅ 已完成

- ✅ Git 仓库已初始化
- ✅ 所有文件已添加并提交
- ✅ 敏感文件已排除（.env, .env.local）

## 📋 下一步：在 GitHub 上创建仓库并推送

### 步骤 1: 在 GitHub 上创建新仓库

1. 访问 https://github.com
2. 点击右上角的 **"+"** 号
3. 选择 **"New repository"**
4. 填写仓库信息：
   - **Repository name**: `agrichain-insurance`（或您喜欢的名称）
   - **Description**: `Blockchain-based Agricultural Weather Insurance Platform - CDS528 Group Project`
   - **Visibility**: 
     - 选择 **Public**（公开，其他人可以看到）
     - 或 **Private**（私有，只有您可以看到）
   - ⚠️ **不要**勾选 "Initialize this repository with a README"
   - ⚠️ **不要**勾选 "Add .gitignore"
   - ⚠️ **不要**勾选 "Choose a license"
5. 点击 **"Create repository"**

### 步骤 2: 连接本地仓库到 GitHub

GitHub 创建仓库后，会显示一个页面，上面有命令。执行以下命令：

**替换 `您的用户名` 和 `仓库名` 为实际值！**

```bash
# 添加远程仓库
git remote add origin https://github.com/您的用户名/仓库名.git

# 重命名分支为 main（如果当前不是 main）
git branch -M main

# 推送到 GitHub
git push -u origin main
```

### 步骤 3: 验证上传

1. 刷新 GitHub 仓库页面
2. 您应该能看到所有文件
3. 确认 `.env` 和 `.env.local` 文件**不在**仓库中

## 🔒 安全检查

运行以下命令确认敏感文件没有被提交：

```bash
git ls-files | Select-String -Pattern "\.env"
```

如果没有任何输出，说明敏感文件已被正确排除。✅

## 📝 示例命令

假设您的 GitHub 用户名是 `yourusername`，仓库名是 `agrichain-insurance`：

```bash
git remote add origin https://github.com/yourusername/agrichain-insurance.git
git branch -M main
git push -u origin main
```

## 🆘 如果遇到问题

### 问题 1: 需要身份验证

如果推送时要求输入用户名和密码：
- 使用 **Personal Access Token**（不是密码）
- 在 GitHub Settings → Developer settings → Personal access tokens 创建 token
- 使用 token 作为密码

### 问题 2: 远程仓库已存在

如果提示远程仓库已存在：
```bash
git remote remove origin
git remote add origin https://github.com/您的用户名/仓库名.git
git push -u origin main
```

### 问题 3: 分支名称不匹配

如果提示分支名称问题：
```bash
git branch -M main
git push -u origin main
```

---

**创建好 GitHub 仓库后，告诉我仓库地址，我可以帮您执行推送命令！** 🚀


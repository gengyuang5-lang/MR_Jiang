# 上传项目到 GitHub 指南

## ⚠️ 重要安全提示

在上传之前，请确保：
- ✅ `.env` 文件不会被提交（已在 .gitignore 中）
- ✅ `.env.local` 文件不会被提交（已在 .gitignore 中）
- ✅ 私钥等敏感信息不会被提交
- ✅ `node_modules` 不会被提交

## 📋 步骤

### 步骤 1: 检查 Git 状态

如果还没有初始化 Git 仓库，需要先初始化：

```bash
git init
```

### 步骤 2: 检查 .gitignore 文件

确保 `.gitignore` 文件包含以下内容（应该已经有了）：

```
node_modules/
.env
.env.local
cache/
artifacts/
typechain-types/
coverage/
*.log
.DS_Store
frontend/.next/
frontend/node_modules/
frontend/.env.local
```

### 步骤 3: 添加文件到 Git

```bash
# 添加所有文件（.gitignore 会自动排除敏感文件）
git add .

# 查看将要提交的文件（确认没有敏感文件）
git status
```

### 步骤 4: 提交文件

```bash
git commit -m "Initial commit: AgriChain Insurance Platform

- Smart contracts deployed on Sepolia
- Frontend with map integration
- Complete insurance policy management system"
```

### 步骤 5: 在 GitHub 上创建仓库

1. 访问 https://github.com
2. 点击右上角的 "+" 号
3. 选择 "New repository"
4. 填写仓库信息：
   - **Repository name**: `agrichain-insurance`（或您喜欢的名称）
   - **Description**: `Blockchain-based Agricultural Weather Insurance Platform`
   - **Visibility**: 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"（因为我们已经有了）
5. 点击 "Create repository"

### 步骤 6: 连接本地仓库到 GitHub

GitHub 会显示命令，类似这样：

```bash
git remote add origin https://github.com/您的用户名/agrichain-insurance.git
git branch -M main
git push -u origin main
```

### 步骤 7: 推送代码

```bash
# 添加远程仓库（替换为您的实际仓库地址）
git remote add origin https://github.com/您的用户名/仓库名.git

# 重命名分支为 main（如果当前是 master）
git branch -M main

# 推送到 GitHub
git push -u origin main
```

## 🔒 安全检查清单

在上传前，请确认：

- [ ] `.env` 文件不在 Git 跟踪中
- [ ] `.env.local` 文件不在 Git 跟踪中
- [ ] `node_modules/` 不在 Git 跟踪中
- [ ] 没有硬编码的私钥
- [ ] 没有硬编码的 API 密钥

运行以下命令检查：

```bash
git status
```

如果看到 `.env` 或 `.env.local` 文件，说明它们没有被忽略，需要：

```bash
# 如果已经添加了，需要移除
git rm --cached .env
git rm --cached frontend/.env.local

# 然后提交
git commit -m "Remove sensitive files from tracking"
```

## 📝 推荐的 README 内容

您的 README.md 已经包含了很好的项目说明。如果需要更新，可以添加：

- 部署的合约地址（Sepolia 测试网）
- 项目演示链接（如果有）
- 贡献指南
- 许可证信息

## 🎯 快速命令总结

```bash
# 1. 初始化 Git（如果还没有）
git init

# 2. 添加所有文件
git add .

# 3. 检查状态（确认没有敏感文件）
git status

# 4. 提交
git commit -m "Initial commit: AgriChain Insurance Platform"

# 5. 添加远程仓库（替换为您的实际地址）
git remote add origin https://github.com/您的用户名/仓库名.git

# 6. 推送到 GitHub
git push -u origin main
```

## 🆘 常见问题

### Q: 如果已经提交了敏感文件怎么办？

A: 使用以下命令移除：

```bash
# 从 Git 中移除但保留本地文件
git rm --cached .env
git rm --cached frontend/.env.local

# 提交更改
git commit -m "Remove sensitive files"

# 推送到 GitHub
git push
```

### Q: 如何更新 .gitignore？

A: 如果 `.gitignore` 需要更新：

```bash
# 编辑 .gitignore 文件
# 然后运行
git rm -r --cached .
git add .
git commit -m "Update .gitignore"
```

### Q: 如何添加多个远程仓库？

A: 可以添加多个远程：

```bash
git remote add origin https://github.com/用户名/仓库名.git
git remote add backup https://github.com/用户名/备份仓库名.git
```

---

**准备好后，告诉我，我可以帮您执行这些命令！** 🚀


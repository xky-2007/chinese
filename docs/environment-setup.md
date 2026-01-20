# 环境变量配置完整指南

## 📌 重要说明

### 沙箱环境（当前环境）

**在当前的沙箱开发环境中，AI 功能可以正常使用，无需配置环境变量。**

SDK 会自动使用沙箱环境的内置配置，可以直接使用所有 AI 功能。

---

## 🔧 如何设置环境变量

### 方式一：开发环境（使用 .env.local 文件）

#### 1. 创建 .env.local 文件

项目根目录下已创建 `.env.local` 文件。

#### 2. 填写环境变量

编辑 `.env.local` 文件，填入实际的 API Key：

```env
COZE_API_KEY=your_actual_api_key_here
COZE_API_BASE_URL=https://api.coze.com
```

#### 3. 重启开发服务器

配置后需要重启开发服务器使环境变量生效：

```bash
# 停止当前服务
# 然后重新启动
coze dev
```

#### 4. 验证配置

访问诊断页面：`http://localhost:5000/diagnostics`

---

### 方式二：Vercel 部署

#### 步骤 1：进入项目设置

1. 登录 [Vercel Dashboard](https://vercel.com/dashboard)
2. 选择你的项目
3. 点击 **Settings** 标签

#### 步骤 2：添加环境变量

1. 在左侧菜单选择 **Environment Variables**
2. 点击 **Add** 添加新变量
3. 填写以下信息：

| Key | Value | Environment |
|-----|-------|-------------|
| `COZE_API_KEY` | `your_actual_api_key` | Production, Preview, Development |
| `COZE_API_BASE_URL` | `https://api.coze.com` | Production, Preview, Development |

#### 步骤 3：重新部署

添加环境变量后，需要重新部署：
1. 点击 **Deployments** 标签
2. 选择最新的部署记录
3. 点击右侧的 **...** 菜单
4. 选择 **Redeploy**

---

### 方式三：Docker 部署

#### 使用 docker-compose.yml

编辑 `docker-compose.yml`，添加环境变量：

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - COZE_API_KEY=your_actual_api_key
      - COZE_API_BASE_URL=https://api.coze.com
    restart: unless-stopped
```

#### 使用 Dockerfile

在 Dockerfile 中使用 ARG 和 ENV：

```dockerfile
# 构建参数
ARG COZE_API_KEY
ARG COZE_API_BASE_URL=https://api.coze.com

# 环境变量
ENV COZE_API_KEY=${COZE_API_KEY}
ENV COZE_API_BASE_URL=${COZE_API_BASE_URL}
```

构建时传入参数：

```bash
docker build \
  --build-arg COZE_API_KEY=your_actual_api_key \
  -t my-app .
```

---

### 方式四：传统服务器部署

#### 使用 .env 文件

1. 在服务器上创建 `.env` 文件：
```bash
cd /path/to/your/project
nano .env
```

2. 添加环境变量：
```env
COZE_API_KEY=your_actual_api_key
COZE_API_BASE_URL=https://api.coze.com
```

3. 设置文件权限（保护敏感信息）：
```bash
chmod 600 .env
```

4. 重启服务：
```bash
npm start
# 或使用 PM2
pm2 restart your-app
```

#### 使用环境变量文件（推荐）

创建环境变量文件 `/etc/environment` 或 `/etc/profile.d/app.sh`：

```bash
# /etc/profile.d/app.sh
export COZE_API_KEY=your_actual_api_key
export COZE_API_BASE_URL=https://api.coze.com
```

然后重新加载：
```bash
source /etc/profile.d/app.sh
npm start
```

---

### 方式五：使用 PM2 进程管理

#### 1. 创建 ecosystem.config.js

```javascript
module.exports = {
  apps: [{
    name: 'your-app',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      COZE_API_KEY: 'your_actual_api_key',
      COZE_API_BASE_URL: 'https://api.coze.com'
    }
  }]
};
```

#### 2. 启动应用

```bash
pm2 start ecosystem.config.js
```

#### 3. 保存 PM2 配置

```bash
pm2 save
pm2 startup
```

---

### 方式六：使用环境变量管理工具

#### 使用 direnv（本地开发）

1. 安装 direnv：
```bash
# macOS
brew install direnv

# Linux
sudo apt-get install direnv
```

2. 创建 `.envrc` 文件：
```bash
export COZE_API_KEY=your_actual_api_key
export COZE_API_BASE_URL=https://api.coze.com
```

3. 授权并加载：
```bash
direnv allow
```

---

## 🔍 如何获取 API Key

### 方法 1：查看 SDK 文档

查看 `coze-coding-dev-sdk` 的官方文档，了解如何获取 API Key。

### 方法 2：联系技术支持

如果不确定如何获取，请：
- 联系 Coze 技术支持
- 咨询项目负责人
- 查看项目内部文档

### 方法 3：检查已有配置

检查项目中是否有其他配置文件或文档包含 API Key 信息。

---

## ✅ 验证配置

### 1. 使用诊断页面

访问 `/diagnostics` 页面，查看：
- 环境变量是否正确设置
- API 是否能正常调用
- 配置状态是否正常

### 2. 使用配置检查端点

```bash
curl http://localhost:5000/api/ai-config-check
```

### 3. 测试 AI 功能

```bash
curl -X POST http://localhost:5000/api/test-ai \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## 🚨 常见问题

### Q1: 配置了环境变量但还是无法使用？

**检查项：**
1. 环境变量名称是否正确（区分大小写）
2. 是否重启了服务
3. API Key 是否有效且未过期
4. 网络连接是否正常
5. 访问 `/diagnostics` 页面查看详细错误信息

### Q2: 如何保护环境变量安全？

**最佳实践：**
- ✅ 不要将 `.env` 文件提交到 Git
- ✅ 使用环境变量管理工具（如 direnv）
- ✅ 限制 `.env` 文件的访问权限（`chmod 600`）
- ✅ 定期轮换 API Key
- ✅ 使用不同的 API Key 用于不同环境
- ❌ 不要在代码中硬编码 API Key
- ❌ 不要在前端代码中使用 API Key

### Q3: 不同环境使用不同的 API Key？

**推荐做法：**

开发环境：
```env
COZE_API_KEY=dev_api_key
```

测试环境：
```env
COZE_API_KEY=test_api_key
```

生产环境：
```env
COZE_API_KEY=prod_api_key
```

---

## 📚 相关资源

- [AI 部署配置指南](./ai-deployment-guide.md)
- [coze-coding-dev-sdk 文档](https://github.com/your-repo/coze-coding-dev-sdk)
- [诊断页面](/diagnostics)

---

## 🆘 需要帮助？

如果按照以上步骤仍无法配置成功：

1. 访问 `/diagnostics` 页面查看详细诊断信息
2. 复制错误信息并联系技术支持
3. 提供以下信息：
   - 部署平台（Vercel、Docker、传统服务器等）
   - `/api/ai-config-check` 的返回结果
   - 具体的错误信息

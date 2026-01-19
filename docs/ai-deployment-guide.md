# AI 模型部署配置指南

## ⚠️ 重要说明

### 沙箱环境

**在当前的沙箱开发环境中，AI 功能已经可以正常使用，无需配置任何环境变量。**

SDK 会在沙箱环境中自动使用内置配置，可以直接使用所有 AI 功能。

### 生产部署

如果您将应用部署到生产环境（Vercel、Docker、传统服务器等），可能需要配置环境变量以确保 AI 功能正常工作。

请使用 `/diagnostics` 页面检查您的系统状态。

---

## 问题诊断

### 快速诊断

访问诊断页面：`/diagnostics`

诊断页面会自动检查：
- SDK 配置状态
- 环境变量设置
- API 是否能正常调用
- 提供详细的错误信息和解决建议

## 解决方案

### 方案一：配置环境变量（推荐）

在部署环境中设置以下环境变量：

#### 如果使用 Vercel
在 Vercel Dashboard 中配置：
1. 进入项目设置
2. 选择 Environment Variables
3. 添加以下变量：
   - `COZE_API_KEY`: 你的 API Key
   - `COZE_API_BASE_URL`: API 基础 URL（如果需要）

#### 如果使用 Docker
在 `docker-compose.yml` 或 Dockerfile 中配置：
```yaml
services:
  app:
    environment:
      - COZE_API_KEY=your_api_key_here
      - COZE_API_BASE_URL=https://api.coze.com
```

#### 如果使用传统服务器
在启动脚本中设置环境变量：
```bash
export COZE_API_KEY=your_api_key_here
export COZE_API_BASE_URL=https://api.coze.com
npm start
```

### 方案二：使用 .env 文件

在项目根目录创建 `.env` 文件：
```env
COZE_API_KEY=your_api_key_here
COZE_API_BASE_URL=https://api.coze.com
```

⚠️ **注意**：
- `.env` 文件不要提交到 Git
- 在 `.gitignore` 中添加 `.env`

### 方案三：代码中显式配置（临时方案）

修改 API 路由，显式传入配置：

```typescript
import { Config } from 'coze-coding-dev-sdk';

// 方式1：从环境变量读取
const config = new Config({
  apiKey: process.env.COZE_API_KEY,
  baseURL: process.env.COZE_API_BASE_URL,
  timeout: 30000,
});

// 方式2：临时硬编码（仅用于测试，不推荐生产环境）
const config = new Config({
  apiKey: 'your_api_key_here',
});
```

## 常见错误类型

### 1. 401 认证失败
**错误信息**: `API 认证失败，请检查环境变量配置`

**原因**: API Key 未设置或无效

**解决**:
- 检查环境变量是否正确设置
- 验证 API Key 是否有效
- 确认 API Key 未过期

### 2. 403 权限不足
**错误信息**: `API 权限不足，请检查访问权限`

**原因**: API Key 权限不足

**解决**:
- 检查 API Key 的权限范围
- 联系服务提供商升级权限

### 3. 429 频率限制
**错误信息**: `API 请求频率超限，请稍后重试`

**原因**: 请求过于频繁

**解决**:
- 添加请求限流
- 使用缓存减少重复请求
- 升级服务套餐

### 4. 500 服务不可用
**错误信息**: `AI 服务暂时不可用，请稍后重试`

**原因**: 服务端问题或网络问题

**解决**:
- 检查网络连接
- 稍后重试
- 联系服务提供商

## 获取 API Key

### coze-coding-dev-sdk 官方文档

根据 SDK 文档，Config 会自动从环境变量加载 API credentials。

可能需要的环境变量名：
- `COZE_API_KEY`
- `COZE_API_BASE_URL`
- `API_KEY`
- `OPENAI_API_KEY`（如果是 OpenAI 兼容）

### 咨询技术支持

如果不确定如何获取 API Key，请：
1. 查看 coze-coding-dev-sdk 的官方文档
2. 联系技术支持
3. 查看项目中的 SDK 集成文档

## 验证配置

配置完成后，测试 AI 功能：

```bash
curl -X POST https://your-domain.com/api/generate-author-background \
  -H "Content-Type: application/json" \
  -d '{"lessonTitle":"春望","lessonAuthor":"杜甫"}'
```

如果看到流式输出，说明配置成功。

## 安全建议

1. **不要硬编码 API Key**：始终使用环境变量
2. **限制环境变量访问**：只允许必要的服务访问
3. **定期轮换 API Key**：提高安全性
4. **监控使用量**：防止滥用和超限
5. **使用生产环境配置**：不要使用测试环境的 API Key

## 调试技巧

### 启用详细日志

在 `src/app/api/generate-author-background/route.ts` 中已添加详细日志：

```typescript
console.log('[AI API] 初始化 LLM 客户端...');
console.log('[AI API] 详细错误信息:', error);
```

### 使用配置检查端点

访问 `/api/ai-config-check` 查看当前配置状态。

### 测试不同端点

- `/api/generate-author-background` - 测试基础 AI 功能
- `/api/character-analysis` - 测试人物分析
- `/api/knowledge-summary` - 测试知识总结
- `/api/generate-reading-comprehension` - 测试阅读理解生成

## 需要帮助？

如果按照以上步骤仍无法解决问题，请提供以下信息：

1. 部署平台（Vercel、Docker、传统服务器等）
2. `/api/ai-config-check` 的返回结果
3. 服务器日志中的 `[AI API]` 错误信息
4. 错误发生时的具体操作

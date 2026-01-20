# JSON 解析错误修复说明

## 问题描述

在部署后，诊断页面可能出现以下错误：

```
配置检查结果:
{
  "success": false,
  "error": "Unexpected token 'I', "Internal S"... is not valid JSON"
}

API 测试结果:
{
  "success": false,
  "diagnostics": {
    "环境变量": {},
    "状态": "测试失败",
    "错误信息": "Unexpected token 'I', "Internal S"... is not valid JSON",
    "错误类型": "NetworkError"
  }
}
```

## 错误原因

这个错误表明前端 JavaScript 在尝试解析 API 响应时遇到了无效的 JSON 格式。常见原因包括：

1. **服务器返回了 HTML 错误页面**而不是 JSON
2. **网络错误导致响应不完整**
3. **API 路由抛出异常**，返回了 Next.js 的默认错误页面
4. **HTTP 状态码不是 200**，但前端仍然尝试解析 JSON

## 解决方案

### 1. 改进前端错误处理

在 `src/app/diagnostics/page.tsx` 中，所有 API 调用都添加了 HTTP 状态检查：

```typescript
// 检查配置
const checkConfig = async () => {
  setLoadingConfig(true);
  try {
    const response = await fetch('/api/ai-config-check');

    // 检查 HTTP 状态
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text}`);
    }

    const data = await response.json();
    setConfigStatus(data);
  } catch (error) {
    setConfigStatus({
      success: false,
      error: error instanceof Error ? error.message : '检查配置失败',
    });
  } finally {
    setLoadingConfig(false);
  }
};
```

**关键改进：**
- 在调用 `response.json()` 之前，先检查 `response.ok`
- 如果 HTTP 状态码不是 2xx，先读取响应文本作为错误信息
- 这样即使服务器返回 HTML 错误页面，也能正确显示错误内容

### 2. 统一使用 createConfig()

在 `src/lib/config-store.ts` 中创建了统一的配置管理函数：

```typescript
export function createConfig(): Config {
  const apiKey = getApiKey();
  const baseUrl = getConfigBaseUrl();

  // 只在 API Key 存在时才传递 apiKey 参数
  const configOptions: any = {};
  if (apiKey.value) {
    configOptions.apiKey = apiKey.value;
  }
  if (baseUrl) {
    configOptions.baseUrl = baseUrl;
  }

  return new Config(configOptions);
}
```

**好处：**
- 避免传递空字符串或 undefined 给 SDK
- 防止 SDK 使用无效的默认 token
- 统一所有 API 路由的配置逻辑

### 3. 更新所有 API 路由

所有使用 SDK 的 API 路由都已更新为使用 `createConfig()` 函数：

- ✅ `src/app/api/ai-config-check/route.ts`
- ✅ `src/app/api/test-ai/route.ts`
- ✅ `src/app/api/generate-author-background/route.ts`
- ✅ `src/app/api/answer-question/route.ts`
- ✅ `src/app/api/character-analysis/route.ts`
- ✅ `src/app/api/detect-category/route.ts`
- ✅ `src/app/api/generate-reading-comprehension/route.ts`
- ✅ `src/app/api/generate-study-content/route.ts`
- ✅ `src/app/api/knowledge-summary/route.ts`
- ✅ `src/app/api/generate-audio/route.ts`
- ✅ `src/app/api/search-reading-links/route.ts`

## 验证方法

### 1. 直接测试 API 端点

```bash
# 测试配置检查
curl http://your-domain.com/api/ai-config-check

# 测试 API 调用
curl -X POST http://your-domain.com/api/test-ai \
  -H "Content-Type: application/json" \
  -d '{}'
```

**预期输出：**有效的 JSON 格式响应

### 2. 检查服务器日志

```bash
# 查看最新的日志
tail -n 20 /app/work/logs/bypass/app.log
```

**查找内容：**
- HTTP 状态码（应该是 200）
- 错误堆栈（如果有的话）
- API 调用的响应内容

### 3. 浏览器控制台

在诊断页面打开浏览器开发者工具，查看：

1. **Network 标签页**：
   - 检查 API 请求的 HTTP 状态码
   - 查看 Response 标签页的内容
   - 确认返回的是 JSON 而不是 HTML

2. **Console 标签页**：
   - 查看是否有 JavaScript 错误
   - 注意 "Unexpected token" 错误的详细信息

## 常见问题排查

### Q: 为什么会出现 "Internal S..." 的错误？

A: "Internal S..." 通常是 "Internal Server Error" 的开头部分。这意味着：
- API 路由在处理请求时抛出了异常
- Next.js 返回了默认的错误页面（HTML 格式）
- 前端尝试将 HTML 解析为 JSON，导致解析失败

### Q: 如何查看实际的错误信息？

A: 使用以下方法：

1. **检查服务器日志**：
   ```bash
   tail -f /app/work/logs/bypass/app.log
   ```

2. **直接访问 API 端点**：
   ```bash
   curl -v http://your-domain.com/api/ai-config-check
   ```

3. **在浏览器中打开网络标签**，查看详细的响应内容

### Q: 部署后如何确保 API 正常工作？

A: 部署检查清单：

- [ ] 访问 `/diagnostics` 页面
- [ ] 点击"检查配置"按钮，确认配置状态正常
- [ ] 点击"测试 API"按钮，确认 API 调用成功
- [ ] 查看浏览器控制台，确认没有 JavaScript 错误
- [ ] 检查服务器日志，确认没有异常

### Q: 如果 API 返回 500 错误怎么办？

A: 按以下步骤排查：

1. **检查环境变量配置**：
   ```bash
   echo $COZE_API_KEY
   echo $COZE_API_BASE_URL
   ```

2. **检查 API Key 是否有效**：
   - 确认 API Key 未过期
   - 确认 API Key 有正确的权限

3. **检查网络连接**：
   - 确认服务器可以访问 `https://api.coze.com`
   - 检查防火墙设置

4. **查看详细错误日志**：
   ```bash
   tail -n 50 /app/work/logs/bypass/app.log | grep -i error
   ```

## 相关文档

- [环境变量配置指南](environment-setup.md)
- [AI 部署配置指南](ai-deployment-guide.md)
- [配置管理系统说明](../src/lib/config-store.ts)

## 更新记录

- **2026-01-20**: 初始版本，修复 JSON 解析错误问题
- 改进前端错误处理逻辑
- 统一使用 `createConfig()` 辅助函数
- 更新所有 API 路由

import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, APIError } from 'coze-coding-dev-sdk';
import { getApiKey, getApiBaseUrl, getConfigBaseUrl } from '@/lib/config-store';

export async function POST(request: NextRequest) {
  console.log('========== AI API 测试诊断 ==========');
  console.log('1. 配置检查:');
  const apiKey = getApiKey();
  const apiBaseUrl = getApiBaseUrl();
  const baseUrl = getConfigBaseUrl();

  console.log('   - API Key 来源:', apiKey.source);
  console.log('   - API Key 是否存在:', !!apiKey.value);
  if (apiKey.value) {
    console.log('   - API Key (前5位):', apiKey.value.substring(0, 5) + '...');
  }
  console.log('   - API Base URL:', baseUrl || '使用 SDK 默认值');

  console.log('\n2. SDK 初始化测试:');
  try {
    const config = new Config({
      apiKey: apiKey.value || undefined,
      baseUrl,
    });
    console.log('   ✓ Config 初始化成功');

    // 尝试创建客户端
    const client = new LLMClient(config);
    console.log('   ✓ LLMClient 创建成功');

    console.log('\n3. 尝试简单的 API 调用:');
    const testMessages = [{ role: 'user' as const, content: '你好，请回复"测试成功"' }];

    console.log('   发送请求...');
    const response = await client.invoke(testMessages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.7,
    });

    console.log('   ✓ API 调用成功!');
    console.log('   响应内容:', response.content);

    return NextResponse.json({
      success: true,
      message: 'AI API 正常工作',
      response: response.content,
      diagnostics: {
        环境变量: {
          COZE_API_KEY: process.env.COZE_API_KEY ? '已设置' : '未设置',
          COZE_API_BASE_URL: process.env.COZE_API_BASE_URL || '未设置',
        },
        状态: '正常',
      },
    });
  } catch (error) {
    console.error('\n✗ API 调用失败!');
    console.error('错误类型:', error instanceof Error ? error.constructor.name : typeof error);

    if (error instanceof APIError) {
      console.error('API 错误信息:', {
        message: error.message,
        statusCode: error.statusCode,
        name: error.name,
      });
    } else if (error instanceof Error) {
      console.error('错误信息:', error.message);
      console.error('错误堆栈:', error.stack);
    }

    return NextResponse.json(
      {
        success: false,
        error: 'AI API 调用失败',
        diagnostics: {
          环境变量: {
            COZE_API_KEY: process.env.COZE_API_KEY ? '已设置' : '未设置',
            COZE_API_BASE_URL: process.env.COZE_API_BASE_URL || '未设置',
            API_KEY: process.env.API_KEY ? '已设置' : '未设置',
          },
          错误信息: error instanceof Error ? error.message : String(error),
          错误类型: error instanceof Error ? error.constructor.name : typeof error,
          错误堆栈: error instanceof Error ? error.stack : undefined,
          解决建议: [
            '1. 检查是否设置了 COZE_API_KEY 环境变量',
            '2. 确保 API Key 有效且未过期',
            '3. 检查网络连接是否正常',
            '4. 确认 API 基础 URL 配置正确',
          ],
        },
      },
      { status: 500 }
    );
  }
}

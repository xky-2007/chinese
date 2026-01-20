import { NextResponse } from 'next/server';
import { createConfig } from '@/lib/config-store';

export async function GET() {
  try {
    // 检查环境变量
    const envVars = {
      NODE_ENV: process.env.NODE_ENV,
      // 检查常见的环境变量名
      COZE_API_KEY: process.env.COZE_API_KEY ? '已设置' : '未设置',
      COZE_API_BASE_URL: process.env.COZE_API_BASE_URL || '未设置',
      API_KEY: process.env.API_KEY ? '已设置' : '未设置',
      OPENAI_API_KEY: process.env.OPENAI_API_KEY ? '已设置' : '未设置',
    };

    // 尝试初始化配置
    console.log('[Config Check] 尝试初始化 SDK Config...');
    const config = createConfig();

    const configInfo = {
      初始化状态: '成功',
      配置信息: 'SDK Config 自动从环境变量加载 API credentials',
    };

    return NextResponse.json({
      success: true,
      data: {
        环境变量: envVars,
        SDK配置: configInfo,
        说明: [
          'coze-coding-dev-sdk 会自动从环境变量加载 API credentials',
          '如果部署后无法使用，请检查环境变量配置',
          '常见问题：API Key 未设置、环境变量名称错误、网络连接问题',
        ],
      },
    });
  } catch (error) {
    console.error('[Config Check] 错误:', error);

    return NextResponse.json(
      {
        success: false,
        error: '配置检查失败',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

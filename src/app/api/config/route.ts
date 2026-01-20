import { NextRequest, NextResponse } from 'next/server';
import { getApiKey, getApiBaseUrl, setMemoryConfig, clearMemoryConfig, getConfigStatus } from '@/lib/config-store';

/**
 * GET /api/config
 * 获取当前配置状态
 */
export async function GET() {
  try {
    const status = getConfigStatus();

    return NextResponse.json({
      success: true,
      data: status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: '获取配置失败',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/config
 * 保存配置到内存
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入
    if (!body.apiKey && !body.apiBaseUrl) {
      return NextResponse.json(
        {
          success: false,
          error: '至少需要提供一个配置项（apiKey 或 apiBaseUrl）',
        },
        { status: 400 }
      );
    }

    // 保存到内存
    setMemoryConfig({
      apiKey: body.apiKey,
      apiBaseUrl: body.apiBaseUrl,
    });

    const status = getConfigStatus();

    return NextResponse.json({
      success: true,
      message: '配置已保存',
      data: status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: '保存配置失败',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/config
 * 清除内存配置
 */
export async function DELETE() {
  try {
    clearMemoryConfig();

    const status = getConfigStatus();

    return NextResponse.json({
      success: true,
      message: '配置已清除',
      data: status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: '清除配置失败',
      },
      { status: 500 }
    );
  }
}

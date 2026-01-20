import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, APIError } from 'coze-coding-dev-sdk';
import { getApiKey, getConfigBaseUrl } from '@/lib/config-store';

export async function POST(request: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor } = await request.json();

    if (!lessonTitle || !lessonAuthor) {
      return NextResponse.json(
        { success: false, error: '缺少必要的课文信息' },
        { status: 400 }
      );
    }

    // 初始化配置和客户端
    console.log('[AI API] 初始化 LLM 客户端...');
    const apiKey = getApiKey();
    const baseUrl = getConfigBaseUrl();

    console.log('[AI API] 配置信息:');
    console.log('  - API Key 来源:', apiKey.source);
    console.log('  - API Key 是否存在:', !!apiKey.value);
    console.log('  - API Base URL:', baseUrl || '使用 SDK 默认值');

    const config = new Config({
      apiKey: apiKey.value || undefined,
      baseUrl,
    });
    const client = new LLMClient(config);
    console.log('[AI API] LLM 客户端初始化成功');

    const systemPrompt = `你是一位高中语文教育专家，擅长分析和讲解文学作品的创作背景。你的任务是详细阐述作者创作某篇课文的背景信息，帮助学生更好地理解作品的内涵。

回答要求：
1. 内容要真实可靠，符合历史事实
2. 结构清晰，分多个方面阐述
3. 语言通俗易懂，适合高中生理解
4. 重点突出与课文相关的背景信息

回答结构（使用 Markdown 格式）：
## 作者生平简介
简要介绍作者的生平、主要成就和文学地位。

## 创作时代背景
描述作品创作时的历史时代背景、社会环境等。

## 创作缘由与动机
详细说明作者创作这篇作品的具体原因、动机和契机。

## 作品主题与社会意义
阐述作品所表达的主题思想以及其社会意义。

## 相关文学流派与影响
介绍作品所属的文学流派及其对后世的影响。

## 学习要点
总结这篇课文的学习重点和需要注意的地方。`;

    const userPrompt = `请详细分析课文《${lessonTitle}》（作者：${lessonAuthor}）的创作背景，帮助学生更好地理解这篇课文。`;

    const messages: Array<{ role: 'system' | 'user'; content: string }> = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    // 创建流式响应
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(messages, {
            model: 'doubao-seed-1-6-251015',
            temperature: 0.7,
          });

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const content = chunk.content.toString();
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              );
            }
          }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('生成作者创作背景失败:', error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ content: '生成失败，请稍后重试' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[AI API] 详细错误信息:', error);

    // 区分不同类型的错误
    let errorMessage = '服务器内部错误';
    let statusCode = 500;

    if (error instanceof APIError) {
      console.error('[AI API] API 错误详情:');
      console.error('  - 消息:', error.message);
      console.error('  - 状态码:', error.statusCode);
      console.error('  - 错误类型:', error.name);

      const status = error.statusCode || 500;

      if (status === 401) {
        const apiKeyConfig = getApiKey();
        errorMessage = apiKeyConfig.source === 'default'
          ? 'API 认证失败，请在诊断页面配置 API Key'
          : 'API 认证失败，请检查 API Key 是否正确';
      } else if (status === 403) {
        errorMessage = 'API 权限不足，请检查访问权限';
      } else if (status === 429) {
        errorMessage = 'API 请求频率超限，请稍后重试';
      } else if (status >= 500) {
        errorMessage = 'AI 服务暂时不可用，请稍后重试';
      } else {
        errorMessage = `API 错误: ${error.message}`;
      }
      statusCode = status;
    } else if (error instanceof Error) {
      console.error('[AI API] 错误堆栈:', error.stack);
      errorMessage = `错误: ${error.message}`;
    }

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: statusCode }
    );
  }
}

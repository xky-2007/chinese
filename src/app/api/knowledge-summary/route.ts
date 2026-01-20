import { NextRequest, NextResponse } from 'next/server';
import { LLMClient } from 'coze-coding-dev-sdk';
import { createConfig } from '@/lib/config-store';

export async function POST(request: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor, markedTexts } = await request.json();

    if (!lessonTitle || !lessonAuthor) {
      return NextResponse.json(
        { success: false, error: '缺少必要的课文信息' },
        { status: 400 }
      );
    }

    const config = createConfig();
    const client = new LLMClient(config);

    // 根据标记内容生成提示词
    let markedContext = '';
    if (markedTexts && markedTexts.length > 0) {
      markedContext = '\n\n学生已经标记了以下重点内容：\n';
      markedTexts.forEach((item: any, index: number) => {
        markedContext += `${index + 1}. [${item.type}] ${item.text}\n`;
      });
    }

    const systemPrompt = `你是一位高中语文教育专家，擅长分析和归纳文学作品的核心知识点。你的任务是帮助学生系统地梳理课文《${lessonTitle}》的重要知识点，方便课后复习和巩固。

回答要求：
1. 知识点要全面、准确，符合高中语文课程标准
2. 结构清晰，逻辑严谨，便于记忆
3. 语言简洁明了，适合高中生理解和记忆
4. 重点突出难点和易混淆点
5. 结合课文的具体内容进行讲解

回答结构（使用 Markdown 格式）：
## 核心概念与知识点
列出课文中的核心概念、专业术语和重要知识点，给出简要解释。

## 重要观点与主题思想
总结课文的主要观点、中心思想和表达的主题。

## 艺术手法与文学特色
分析课文使用的主要艺术手法、修辞技巧和文学特色，并举例说明。

## 语言特色与经典语句
提炼课文的语言特色，摘录并赏析经典语句。

## 情感与思想内涵
分析课文的情感基调、思想深度和文化内涵。

## 学习要点与记忆方法
总结课文的学习重点，提供实用的记忆方法和复习技巧。

## 易错点与注意事项
指出学生在学习这篇课文时容易犯错的地方和需要注意的问题。`;

    const userPrompt = `请系统梳理课文《${lessonTitle}》（作者：${lessonAuthor}）的核心知识点，帮助学生进行归纳总结。${markedContext}`;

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
          console.error('生成知识点归纳失败:', error);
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
    console.error('API 错误:', error);
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

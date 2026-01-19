import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor, lessonCategory } = await request.json();

    if (!lessonTitle || !lessonAuthor) {
      return NextResponse.json(
        { success: false, error: '缺少必要的课文信息' },
        { status: 400 }
      );
    }

    const config = new Config();
    const client = new LLMClient(config);

    const systemPrompt = `你是一位高中语文教育专家，擅长设计阅读理解题目。你的任务是根据课文信息生成 3-5 道阅读理解题，帮助学生深入理解课文。

要求：
1. 题目数量：3-5 道
2. 题目类型：选择题（每题 4 个选项）
3. 难度适中：符合高中语文阅读理解标准
4. 内容全面：涵盖课文的各个方面，如主旨、人物、写作手法、语言特色等
5. 答案准确：正确答案必须明确且有依据
6. 解析详细：提供详细的答案解析，说明为什么选择该答案

输出格式（使用 Markdown 格式）：

## 第 X 题
**题目内容**

A. 选项 A
B. 选项 B
C. 选项 C
D. 选项 D

**答案：** A/B/C/D

**解析：** 详细解析...`;

    const userPrompt = `请根据课文《${lessonTitle}》（作者：${lessonAuthor}，体裁：${lessonCategory || '未知'}》）生成 3-5 道阅读理解题。题目要涵盖课文的主要内容、思想感情、艺术特色等方面。`;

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
          console.error('生成阅读理解题失败:', error);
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

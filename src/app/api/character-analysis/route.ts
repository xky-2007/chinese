import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor, lessonCategory, characterName, mode } = await request.json();

    if (!lessonTitle || !lessonAuthor) {
      return NextResponse.json(
        { success: false, error: '缺少必要的课文信息' },
        { status: 400 }
      );
    }

    const config = new Config();
    const client = new LLMClient(config);

    let systemPrompt = '';
    let userPrompt = '';

    // 模式1：生成人物列表
    if (mode === 'list') {
      systemPrompt = `你是一位高中语文教育专家，擅长分析文学作品中的人物形象。你的任务是找出课文中出现的主要人物。

要求：
1. 准确识别课文中所有重要人物
2. 列出人物时使用简洁的姓名
3. 只输出人物姓名列表，每行一个
4. 不需要任何解释说明
5. 按照人物在文中的重要性排序

输出格式（纯文本，每行一个人物名）：
人物1
人物2
人物3`;

      userPrompt = `请列出课文《${lessonTitle}》（作者：${lessonAuthor}，体裁：${lessonCategory || '未知'}）中的主要人物列表。`;
    }
    // 模式2：分析人物形象
    else if (mode === 'analyze') {
      if (!characterName) {
        return NextResponse.json(
          { success: false, error: '缺少人物姓名' },
          { status: 400 }
        );
      }

      systemPrompt = `你是一位高中语文教育专家，擅长深入分析文学作品中的人物形象。你的任务是详细分析课文中某个人物的形象特征。

要求：
1. 内容要全面，从多个角度分析人物
2. 结合课文具体事例进行分析
3. 语言通俗易懂，适合高中生理解
4. 分析要有深度，帮助学生理解人物内涵

回答结构（使用 Markdown 格式）：
## 人物简介
简要介绍人物的身份、地位等基本信息。

## 性格特征
详细分析人物的性格特点，结合课文中的具体描写和事例说明。

## 外貌与行为描写
分析作者对人物外貌和行为的描写，这些描写如何反映人物形象。

## 语言特色
分析人物的语言特点，从中体现的人物性格和思想。

## 在文中的作用
分析该人物在文中的地位、作用以及对情节发展的推动作用。

## 作者塑造手法
分析作者是运用什么手法来塑造这个人物形象的（如对比、衬托、细节描写等）。

## 人物评价与启示
对人物进行客观评价，并说明这个人物给我们的启示。

## 关键语句摘录
摘录文中描写该人物的关键语句，并简要分析。`;

      userPrompt = `请详细分析课文《${lessonTitle}》（作者：${lessonAuthor}，体裁：${lessonCategory || '未知'}）中人物"${characterName}"的形象。`;
    } else {
      return NextResponse.json(
        { success: false, error: '无效的分析模式' },
        { status: 400 }
      );
    }

    const messages: Array<{ role: 'system' | 'user'; content: string }> = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    // 如果是生成列表模式，使用非流式响应
    if (mode === 'list') {
      const response = await client.invoke(messages, {
        model: 'doubao-seed-1-6-251015',
        temperature: 0.3,
      });

      // 解析人物列表
      const characters = response.content
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      return NextResponse.json({
        success: true,
        data: {
          characters: characters,
        },
      });
    }
    // 如果是分析模式，使用流式响应
    else {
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
            console.error('分析人物形象失败:', error);
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ content: '分析失败，请稍后重试' })}\n\n`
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
    }
  } catch (error) {
    console.error('API 错误:', error);
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

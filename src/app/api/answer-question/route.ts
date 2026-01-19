import { NextRequest } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

// 解答预习疑问
export async function POST(req: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor, lessonCategory, question } = await req.json();

    // 验证输入
    if (!lessonTitle || !question) {
      return new Response('缺少必要信息', { status: 400 });
    }

    // 创建 LLM 客户端
    const config = new Config();
    const client = new LLMClient(config);

    // 构建系统提示词
    const systemPrompt = `你是一位专业的高中语文教学助手，擅长解答学生在预习过程中遇到的各种疑问。你的任务是根据课文信息和学生提出的疑问，给出准确、详细、易懂的解答。

解答要求：
1. 内容要真实可靠，符合课文原文
2. 解释要详细、准确，适合高中生理解
3. 结构清晰，条理分明
4. 要结合课文具体内容进行讲解
5. 语言亲切，鼓励学生积极思考

回答结构（使用Markdown格式）：
## 解答
（详细解答学生的疑问，包括：
- 疑问涉及的课文内容
- 相关的知识点分析
- 具体的解释和说明）

## 拓展知识
（可选，提供一些与疑问相关的拓展知识，帮助学生更深入理解）

## 学习建议
（可选，给出一些学习建议或思考方向，帮助学生更好地掌握相关内容）`;

    // 构建用户消息
    const userMessage = `请解答以下预习疑问：

课文标题：${lessonTitle}
作者：${lessonAuthor || '未知'}
分类：${lessonCategory || '未知'}

学生疑问：${question}

请给出详细、易懂的解答。`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userMessage },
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
              const text = chunk.content.toString();
              const data = `data: ${JSON.stringify({ content: text })}\n\n`;
              controller.enqueue(encoder.encode(data));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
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
    console.error('API error:', error);
    return new Response('服务器错误', { status: 500 });
  }
}

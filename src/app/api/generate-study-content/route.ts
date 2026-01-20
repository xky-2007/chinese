import { NextRequest } from 'next/server';
import { LLMClient } from 'coze-coding-dev-sdk';
import { createConfig } from '@/lib/config-store';

// 生成生字词和知识点
export async function POST(req: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor } = await req.json();

    // 验证输入
    if (!lessonTitle) {
      return new Response('课文标题不能为空', { status: 400 });
    }

    // 创建 LLM 客户端
    const config = createConfig();
    const client = new LLMClient(config);

    // 构建系统提示词
    const systemPrompt = `你是一位专业的高中语文教学助手。针对给定的课文，生成详细的生字词列表和需要掌握的知识点。

请严格按照以下格式输出（使用Markdown格式）：

## 生字词
（列出10-15个重点生字词，每个包括：读音、释义、例句）
格式示例：
### 词语名
- **读音**：[拼音]
- **释义**：[详细解释]
- **例句**：[出自课文或常用例句]

---

## 需要掌握的知识点
（列出5-8个重要知识点，包括作者简介、写作背景、文章主旨、修辞手法、艺术特色等）
格式示例：
### 知识点标题
[详细说明内容，不少于3句话]

---

注意事项：
1. 生字词要选择重点、难点，不要过于简单
2. 知识点要结合课文实际内容，不能泛泛而谈
3. 解释要详细、准确，适合高中生理解
4. 每个知识点要有具体的课文依据`;

    // 构建用户消息
    const userMessage = `请为以下课文生成生字词和知识点：

课文标题：${lessonTitle}
作者：${lessonAuthor || '未知'}

请严格按照格式要求生成。`;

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

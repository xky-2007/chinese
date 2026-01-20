import { NextRequest, NextResponse } from 'next/server';
import { LLMClient } from 'coze-coding-dev-sdk';
import { createConfig } from '@/lib/config-store';

export async function POST(request: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor } = await request.json();

    if (!lessonTitle || !lessonAuthor) {
      return NextResponse.json(
        { success: false, error: '缺少必要的课文信息' },
        { status: 400 }
      );
    }

    const config = createConfig();
    const client = new LLMClient(config);

    const systemPrompt = `你是一位高中语文教育专家，擅长分析文学作品的体裁和类别。你的任务是根据课文的标题和作者，准确判断课文的类别。

课文的分类包括：
- 诗词：包括古诗、词、曲等韵文作品
- 散文：以抒情、记叙、议论为主的散文作品
- 古文：古代文言文作品，包括史传散文、议论文等
- 现代文：现代散文、小说节选等白话文作品
- 议论文：以议论为主的现代文章
- 说明文：以说明介绍为主的现代文章
- 小说：小说作品的节选或完整作品

重要提示：
1. 只返回一个分类名称
2. 返回的分类必须是上述列表中的一个
3. 不要返回任何解释、说明或其他文字
4. 不要使用 Markdown 格式
5. 示例：杜甫《春望》 -> 诗词，朱自清《荷塘月色》 -> 散文`;

    const userPrompt = `请判断课文《${lessonTitle}》（作者：${lessonAuthor}）的类别。只返回分类名称。`;

    const messages: Array<{ role: 'system' | 'user'; content: string }> = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    // 调用 LLM 获取分类（使用流式输出）
    const llmStream = client.stream(messages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.3,
    });

    // 收集所有内容
    let fullContent = '';
    for await (const chunk of llmStream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // 提取分类名称
    let category = fullContent.trim();

    console.log('LLM 原始返回内容:', fullContent);
    console.log('提取的分类名称:', category);

    // 如果内容为空，使用默认分类
    if (!category) {
      console.log('LLM 返回内容为空，使用默认分类');
      category = '现代文';
    }

    // 清理可能包含的格式符号
    category = category
      .replace(/^#+\s*/, '')  // 移除 Markdown 标题符号
      .replace(/\*\*/g, '')   // 移除加粗符号
      .trim();

    console.log('清理后的分类名称:', category);

    // 验证分类是否在有效列表中
    const validCategories = ['诗词', '散文', '古文', '现代文', '议论文', '说明文', '小说'];
    const finalCategory = validCategories.includes(category) ? category : '现代文';

    console.log('最终使用的分类:', finalCategory);

    return NextResponse.json({
      success: true,
      data: {
        category: finalCategory,
      },
    });
  } catch (error) {
    console.error('分类检测失败，详细错误信息:', error);
    console.error('错误堆栈:', error instanceof Error ? error.stack : 'Unknown stack');

    // 返回更详细的错误信息（仅在开发环境）
    const isDev = process.env.NODE_ENV === 'development';
    return NextResponse.json(
      { 
        success: false, 
        error: '分类检测失败',
        details: isDev ? error instanceof Error ? error.message : String(error) : undefined
      },
      { status: 500 }
    );
  }
}

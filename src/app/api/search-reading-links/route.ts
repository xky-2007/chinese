import { NextRequest } from 'next/server';
import { SearchClient } from 'coze-coding-dev-sdk';
import { createConfig } from '@/lib/config-store';

export const runtime = 'nodejs';

interface SearchReadingLinksRequest {
  lessonTitle: string;
  lessonAuthor?: string;
}

export async function POST(req: NextRequest) {
  try {
    const { lessonTitle, lessonAuthor }: SearchReadingLinksRequest = await req.json();

    // 验证输入
    if (!lessonTitle) {
      return new Response(
        JSON.stringify({
          success: false,
          error: '课文标题不能为空',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // 创建搜索客户端
    const config = createConfig();
    const client = new SearchClient(config);

    // 构建搜索查询词
    const searchQuery = lessonAuthor
      ? `${lessonTitle} ${lessonAuthor} 朗读音频`
      : `${lessonTitle} 朗读音频`;

    // 执行搜索
    const response = await client.webSearch(searchQuery, 10, true);

    // 提取并过滤朗读相关的链接
    const readingLinks = response.web_items
      ?.filter((item) => {
        const title = item.title.toLowerCase();
        const snippet = item.snippet.toLowerCase();
        return (
          title.includes('朗读') ||
          title.includes('朗诵') ||
          title.includes('音频') ||
          title.includes('mp3') ||
          snippet.includes('朗读') ||
          snippet.includes('朗诵') ||
          snippet.includes('音频')
        );
      })
      .slice(0, 5)
      .map((item) => ({
        title: item.title,
        url: item.url,
        siteName: item.site_name,
        snippet: item.snippet,
      }));

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          readingLinks: readingLinks || [],
          summary: response.summary,
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Search reading links error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: '搜索朗读链接失败，请稍后重试',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

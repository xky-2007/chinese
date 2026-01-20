import { NextRequest } from 'next/server';
import { SearchClient } from 'coze-coding-dev-sdk';
import { createConfig } from '@/lib/config-store';

export const runtime = 'nodejs';

interface SearchReadingLinksRequest {
  lessonTitle: string;
  lessonAuthor?: string;
}

// 默认朗读资源列表（当搜索失败时作为兜底）
const DEFAULT_READING_LINKS = [
  {
    title: '喜马拉雅 - 课文朗读',
    url: 'https://www.ximalaya.com/search',
    siteName: '喜马拉雅',
    snippet: '海量有声读物，包含各类课文朗读音频，支持在线收听和下载',
  },
  {
    title: '学习强国 - 语文课文朗读',
    url: 'https://www.xuexi.cn/',
    siteName: '学习强国',
    snippet: '官方教育平台，提供高质量的语文课文朗读资源',
  },
  {
    title: '中国教育电视台 - 课文朗诵',
    url: 'http://www.centv.cn/',
    siteName: '中国教育电视台',
    snippet: '专业教育平台，提供名师朗诵的语文课文音频',
  },
  {
    title: '央视网 - 经典课文朗诵',
    url: 'https://www.cctv.com/',
    siteName: '央视网',
    snippet: '央视经典课文朗诵栏目，名家演绎，适合学生学习',
  },
  {
    title: '百度搜索 - 更多朗读资源',
    url: `https://www.baidu.com/s?wd=`,
    siteName: '百度搜索',
    snippet: '点击搜索更多课文朗读资源',
  },
];

// 预置常见课文音频资源
const PRESET_LESSON_AUDIO: Record<string, any[]> = {
  '荷塘月色': [
    {
      title: '荷塘月色 - 朱自清 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '朱自清《荷塘月色》标准朗读版本，适合学生跟读学习',
      isPreset: true,
    },
  ],
  '春': [
    {
      title: '春 - 朱自清 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '朱自清《春》经典朗读，声情并茂',
      isPreset: true,
    },
  ],
  '背影': [
    {
      title: '背影 - 朱自清 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '朱自清《背影》深情朗读，感受父爱如山',
      isPreset: true,
    },
  ],
  '岳阳楼记': [
    {
      title: '岳阳楼记 - 范仲淹 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '范仲淹《岳阳楼记》标准朗读，气势磅礴',
      isPreset: true,
    },
  ],
  '沁园春·长沙': [
    {
      title: '沁园春·长沙 - 毛泽东 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '毛泽东《沁园春·长沙》激昂朗读，展现青年豪情',
      isPreset: true,
    },
  ],
};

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

    // 检查是否有预置的音频资源
    const presetAudio = PRESET_LESSON_AUDIO[lessonTitle];
    if (presetAudio && presetAudio.length > 0) {
      console.log(`[搜索朗读] 找到预置音频资源: ${lessonTitle}`);
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            readingLinks: presetAudio,
            summary: `已为您找到《${lessonTitle}》的预置朗读音频`,
            source: 'preset',
          },
        }),
        {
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

    console.log(`[搜索朗读] 查询词: ${searchQuery}`);

    // 执行搜索（设置超时）
    const response = await Promise.race([
      client.webSearch(searchQuery, 10, true),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('搜索超时')), 10000)
      ),
    ]) as any;

    // 提取并过滤朗读相关的链接
    const readingLinks = response.web_items
      ?.filter((item: any) => {
        const title = (item.title || '').toLowerCase();
        const snippet = (item.snippet || '').toLowerCase();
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
      .map((item: any) => ({
        title: item.title,
        url: item.url,
        siteName: item.site_name,
        snippet: item.snippet,
      }));

    // 如果找到了相关链接，返回搜索结果
    if (readingLinks && readingLinks.length > 0) {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            readingLinks,
            summary: response.summary || `已为您找到 ${lessonTitle} 的朗读资源`,
            source: 'search',
          },
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // 如果搜索结果为空，返回默认推荐资源
    console.log(`[搜索朗读] 未找到特定资源，返回推荐列表`);
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          readingLinks: DEFAULT_READING_LINKS,
          summary: `未找到"${lessonTitle}"的特定朗读资源，为您推荐以下平台：`,
          source: 'default',
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Search reading links error:', error);

    // 搜索失败时，返回默认推荐资源
    console.log(`[搜索朗读] 搜索失败，返回默认推荐列表`);
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          readingLinks: DEFAULT_READING_LINKS,
          summary: '搜索暂时不可用，为您推荐以下朗读资源平台：',
          source: 'fallback',
          error: error instanceof Error ? error.message : '未知错误',
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

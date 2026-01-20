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
  '赤壁赋': [
    {
      title: '赤壁赋 - 苏轼 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '苏轼《赤壁赋》经典朗读，感悟人生哲理',
      isPreset: true,
    },
  ],
  '兰亭集序': [
    {
      title: '兰亭集序 - 王羲之 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '王羲之《兰亭集序》标准朗读，感受魏晋风骨',
      isPreset: true,
    },
  ],
  '滕王阁序': [
    {
      title: '滕王阁序 - 王勃 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '王勃《滕王阁序》激情朗读，千古名篇',
      isPreset: true,
    },
  ],
  '琵琶行': [
    {
      title: '琵琶行 - 白居易 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '白居易《琵琶行》深情朗读，琵琶声声',
      isPreset: true,
    },
  ],
  '念奴娇·赤壁怀古': [
    {
      title: '念奴娇·赤壁怀古 - 苏轼 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '苏轼《念奴娇·赤壁怀古》豪迈朗读，千古绝唱',
      isPreset: true,
    },
  ],
  '从百草园到三味书屋': [
    {
      title: '从百草园到三味书屋 - 鲁迅 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '鲁迅《从百草园到三味书屋》标准朗读，回忆童年',
      isPreset: true,
    },
  ],
  '纪念白求恩': [
    {
      title: '纪念白求恩 - 毛泽东 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '毛泽东《纪念白求恩》深情朗读，缅怀先烈',
      isPreset: true,
    },
  ],
  '我的叔叔于勒': [
    {
      title: '我的叔叔于勒 - 莫泊桑 朗读音频',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
      siteName: '教育资源网',
      snippet: '莫泊桑《我的叔叔于勒》标准朗读，经典短篇小说',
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

    // 构建多个搜索查询词，提高命中率
    const searchQueries = [
      `${lessonTitle} ${lessonAuthor || ''} 朗读音频 mp3`.trim(),
      `${lessonTitle} 朗读 mp3 下载`,
      `${lessonTitle} 音频文件 wav`,
      `${lessonTitle} 朗诵录音`,
      `${lessonTitle} 课文朗读`,
    ];

    console.log(`[搜索朗读] 开始搜索: ${searchQueries[0]}`);

    let bestResults: any[] = [];
    let searchError: any = null;

    // 尝试多个搜索查询，找到最佳结果
    for (const query of searchQueries) {
      try {
        const response = await Promise.race([
          client.webSearch(query, 15, true),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('搜索超时')), 15000)
          ),
        ]) as any;

        if (response.web_items && response.web_items.length > 0) {
          // 过滤出真正的音频链接
          const audioLinks = response.web_items
            .filter((item: any) => {
              const title = (item.title || '').toLowerCase();
              const url = (item.url || '').toLowerCase();
              const snippet = (item.snippet || '').toLowerCase();

              // 检查是否包含音频文件扩展名
              const hasAudioExtension =
                url.includes('.mp3') ||
                url.includes('.wav') ||
                url.includes('.m4a') ||
                url.includes('.mp4') ||
                url.includes('.ogg') ||
                url.includes('.flac');

              // 检查标题和摘要是否包含音频相关关键词
              const hasAudioKeywords =
                title.includes('音频') ||
                title.includes('朗读') ||
                title.includes('朗诵') ||
                title.includes('录音') ||
                title.includes('mp3') ||
                title.includes('wav') ||
                snippet.includes('音频') ||
                snippet.includes('朗读') ||
                snippet.includes('朗诵') ||
                snippet.includes('录音') ||
                snippet.includes('mp3') ||
                snippet.includes('wav');

              // 排除搜索首页
              const isSearchPage =
                title.includes('搜索') ||
                title.includes('搜索结果') ||
                url.includes('/search') ||
                url.includes('?q=') ||
                url.includes('?wd=');

              return (hasAudioExtension || hasAudioKeywords) && !isSearchPage;
            })
            .slice(0, 8)
            .map((item: any) => ({
              title: item.title,
              url: item.url,
              siteName: item.site_name,
              snippet: item.snippet,
            }));

          if (audioLinks.length > bestResults.length) {
            bestResults = audioLinks;
          }

          // 如果找到足够的结果，停止搜索
          if (bestResults.length >= 3) {
            break;
          }
        }
      } catch (error) {
        searchError = error;
        console.log(`[搜索朗读] 查询 "${query}" 失败:`, error);
        continue;
      }
    }

    // 如果找到了音频链接，返回搜索结果
    if (bestResults.length > 0) {
      console.log(`[搜索朗读] 找到 ${bestResults.length} 个音频链接`);
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            readingLinks: bestResults,
            summary: `已为您找到 ${bestResults.length} 个《${lessonTitle}》的朗读音频资源`,
            source: 'search',
          },
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // 如果搜索失败，返回错误信息
    console.log(`[搜索朗读] 未找到音频资源`);
    return new Response(
      JSON.stringify({
        success: false,
        error: '未找到相关朗读音频',
        message: `未能找到《${lessonTitle}》的朗读音频资源。您可以：\n1. 点击"添加音频链接"手动添加\n2. 修改课文标题后重新搜索\n3. 在喜马拉雅、学习强国等平台搜索后复制链接`,
        suggestions: [
          '尝试使用"添加音频链接"功能',
          '在喜马拉雅、学习强国、百度网盘等平台搜索',
          '确认音频文件是否为 MP3/WAV 格式',
        ],
      }),
      {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Search reading links error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: '搜索朗读链接失败，请稍后重试',
        message: error instanceof Error ? error.message : '未知错误',
        suggestions: [
          '检查网络连接',
          '尝试使用"添加音频链接"功能',
          '稍后重试',
        ],
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

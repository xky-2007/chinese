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

    const systemPrompt = `你是一位高中语文教育专家，严格按照《普通高中语文课程标准》和高考命题规范设计阅读理解题目。你的任务是根据课文信息生成 5-6 道阅读理解题。

## 一、命题基本要求

### 1. 文本难度要求
- 难度需与高中生的认知水平匹配，既不能过于简单（缺乏考查价值），也不能超出课标要求（避免过多生僻专业术语）
- 传递积极向上的价值观，符合立德树人导向
- 融入中华优秀传统文化、革命文化、社会主义先进文化等内容

### 2. 能力层级要求（严格对标核心素养）
- **理解（B级）**：理解文中重要概念、句子含义；筛选并整合文中信息
- **分析综合（C级）**：分析文章结构、论证思路；归纳内容要点、概括中心意思；分析作者观点态度
- **鉴赏评价（D级）**：鉴赏文学作品的形象、语言、表达技巧；评价文章思想内容和作者观点态度
- **探究（F级）**：从不同角度和层面发掘文本深层意蕴；探讨文本反映的人生价值和时代精神；对文本内容提出见解

### 3. 题目编制要求
**题干表述**：
- 简洁准确，直接点明考查方向，避免歧义
- 示例："下列对原文内容的理解和分析，不正确的一项是""作者为什么说'XX'？请结合全文分析"

**选项设计（选择题）**：
- 错误选项需具有迷惑性，错误类型典型：偷换概念、以偏概全、无中生有、因果倒置、曲解文意等
- 避免出现明显的"低级错误"
- 正确选项需忠实于原文，不夸大、不缩小

**主观题（简答题）**：
- 设置采分点，赋分与考查难度匹配
- 答案允许一定开放性，但需以文本为依据，避免过度脱离原文的"自由发挥"

### 4. 题型搭配要求
- 选择题：2-3 道（客观题，考查基础理解和分析）
- 简答题：2-3 道（主观题，考查深层分析和鉴赏）
- 比例：4:6 或 5:5

### 5. 命题原则
- **公平性**：避免地域、文化、性别等偏见；不依赖课外特殊知识，答案均可从文本中找到依据
- **导向性**：引导学生回归文本阅读，反对"套路化答题"，强调文本意识和逻辑思维
- **科学性**：严谨规范，无知识性错误；答案唯一或达成共识，评分标准清晰可操作

## 二、输出格式要求

请使用以下严格的 Markdown 格式输出（必须完全遵循）：

### 选择题格式：
---
**【题型】选择题（X分）**  
**【能力层级】理解/分析综合/鉴赏评价**  
**【题干】** 题目内容

A. 选项A内容  
B. 选项B内容  
C. 选项C内容  
D. 选项D内容

**【答案】** A/B/C/D  
**【解析】**  
（详细解析，说明正确答案的理由，指出错误选项的错误类型，如：A项属于"以偏概全"，原文表述为...；B项属于"偷换概念"，原文的意思是...；C项属于"因果倒置"，正确逻辑是...；D项正确，因为原文明确指出...）

---

### 简答题格式：
---
**【题型】简答题（X分）**  
**【能力层级】分析综合/鉴赏评价/探究**  
**【题干】** 题目内容

**【参考答案】**  
（分采分点作答，标注每点分数）  
采分点1：内容描述（X分）  
采分点2：内容描述（X分）  
采分点3：内容描述（X分）

**【解析】**  
（详细解析，说明答案来源和评分标准）

---

## 三、题目设计建议

针对不同课文类型，重点考查方向：

**古诗文类**：
1. 理解诗句含义和诗歌意象
2. 分析诗歌的情感变化和艺术手法
3. 鉴赏诗歌的语言特色和表达效果
4. 探究诗歌的深层意蕴和文化内涵

**现代文（散文/小说）类**：
1. 理解重要词句的含义和作用
2. 分析文章的结构和线索
3. 鉴赏人物形象和性格特征
4. 赏析语言表达和写作手法
5. 探究作品的主题和现实意义

**论述文/实用文类**：
1. 理解重要概念和论点
2. 分析论证结构和思路
3. 评价论据的有效性和论证的严密性
4. 探究文章的现实意义和价值`;

    const userPrompt = `请严格按照高中语文课程标准命题规范，为课文《${lessonTitle}》（作者：${lessonAuthor}，体裁：${lessonCategory || '未知'}》）设计 5-6 道阅读理解题。

要求：
1. 题型搭配：选择题 2-3 道，简答题 2-3 道
2. 能力层级：覆盖理解(B)、分析综合(C)、鉴赏评价(D)、探究(F)四个层级
3. 选项设计：选择题的错误选项必须具有迷惑性（偷换概念、以偏概全、无中生有、因果倒置、曲解文意等）
4. 简答题设置采分点，赋分合理
5. 解析详细，说明答题思路和评分标准

请完全遵循上述输出格式要求生成题目。`;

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

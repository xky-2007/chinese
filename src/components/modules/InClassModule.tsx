'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BookOpen,
  Star,
  Send,
  Trash2,
  Tag,
  Clock,
  Loader2,
  Sparkles,
  History,
  RefreshCw,
  Users,
  User,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Download,
} from 'lucide-react';

// 知识点分类
const KNOWLEDGE_TYPES = [
  { id: '1', name: '重要观点', color: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400' },
  { id: '2', name: '文学手法', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400' },
  { id: '3', name: '语言特色', color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' },
  { id: '4', name: '背景知识', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400' },
  { id: '5', name: '关键语句', color: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400' },
];

export default function InClassModule() {
  const [customLessons, setCustomLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [authorBackground, setAuthorBackground] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const [markedTexts, setMarkedTexts] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState('');
  const [highlightText, setHighlightText] = useState('');

  // 人物形象分析相关状态
  const [characters, setCharacters] = useState<string[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<string>('');
  const [characterAnalysis, setCharacterAnalysis] = useState('');
  const [isGeneratingCharacters, setIsGeneratingCharacters] = useState(false);
  const [isAnalyzingCharacter, setIsAnalyzingCharacter] = useState(false);

  // 解惑相关状态
  const [previewQuestions, setPreviewQuestions] = useState<any[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [questionAnswer, setQuestionAnswer] = useState('');
  const [isAnswering, setIsAnswering] = useState(false);
  const [noConfusionMessage, setNoConfusionMessage] = useState(false);

  // 归纳板块相关状态
  const [knowledgeSummary, setKnowledgeSummary] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  // 从本地存储加载课文列表
  useEffect(() => {
    const loadLessons = () => {
      const storedLessons = localStorage.getItem('customLessons');
      if (storedLessons) {
        setCustomLessons(JSON.parse(storedLessons));
      }
    };

    loadLessons();

    // 加载上次选择的课文
    const storedSelectedLesson = localStorage.getItem('selectedLesson');
    if (storedSelectedLesson) {
      const lesson = JSON.parse(storedSelectedLesson);
      setSelectedLesson(lesson);
      generateAuthorBackground(lesson);
    }

    // 加载预习疑问
    const storedQuestions = localStorage.getItem('previewQuestions');
    if (storedQuestions) {
      setPreviewQuestions(JSON.parse(storedQuestions));
    }
  }, []);

  // 刷新课文列表
  const refreshLessons = () => {
    const storedLessons = localStorage.getItem('customLessons');
    if (storedLessons) {
      setCustomLessons(JSON.parse(storedLessons));
    } else {
      setCustomLessons([]);
    }
  };

  // 生成作者创作背景（流式输出）
  const generateAuthorBackground = async (lesson: any) => {
    setIsGenerating(true);
    setAuthorBackground('');

    try {
      const response = await fetch('/api/generate-author-background', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          lessonAuthor: lesson.author,
          lessonCategory: lesson.category,
        }),
      });

      if (!response.ok) {
        throw new Error('生成失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setAuthorBackground((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('生成作者创作背景失败:', error);
      setAuthorBackground('生成失败，请稍后重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 保存课文选择
  const handleSelectLesson = (lessonId: string) => {
    const lesson = customLessons.find(l => l.id === parseInt(lessonId));
    if (lesson) {
      setSelectedLesson(lesson);
      localStorage.setItem('selectedLesson', JSON.stringify(lesson));
      generateAuthorBackground(lesson);
      // 清空之前的人物分析
      setCharacters([]);
      setSelectedCharacter('');
      setCharacterAnalysis('');
    }
  };

  // 生成人物列表
  const generateCharacterList = async () => {
    if (!selectedLesson) return;

    setIsGeneratingCharacters(true);
    setCharacters([]);

    try {
      const response = await fetch('/api/character-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          lessonAuthor: selectedLesson.author,
          lessonCategory: selectedLesson.category,
          mode: 'list',
        }),
      });

      const result = await response.json();

      if (result.success && result.data.characters.length > 0) {
        setCharacters(result.data.characters);
      } else {
        setCharacters([]);
      }
    } catch (error) {
      console.error('生成人物列表失败:', error);
      setCharacters([]);
    } finally {
      setIsGeneratingCharacters(false);
    }
  };

  // 分析人物形象（流式输出）
  const analyzeCharacter = async (character: string) => {
    if (!selectedLesson) return;

    setSelectedCharacter(character);
    setIsAnalyzingCharacter(true);
    setCharacterAnalysis('');

    try {
      const response = await fetch('/api/character-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          lessonAuthor: selectedLesson.author,
          lessonCategory: selectedLesson.category,
          characterName: character,
          mode: 'analyze',
        }),
      });

      if (!response.ok) {
        throw new Error('分析失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setCharacterAnalysis((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('分析人物形象失败:', error);
      setCharacterAnalysis('分析失败，请稍后重试');
    } finally {
      setIsAnalyzingCharacter(false);
    }
  };

  // 添加重点标记
  const addMarkedText = () => {
    if (highlightText.trim() && selectedType) {
      const type = KNOWLEDGE_TYPES.find(t => t.id === selectedType);
      setMarkedTexts([
        ...markedTexts,
        {
          id: Date.now(),
          text: highlightText,
          type: type?.name,
          color: type?.color,
          time: new Date().toLocaleTimeString(),
        },
      ]);
      setHighlightText('');
      setSelectedType('');
    }
  };

  const deleteMarkedText = (id: number) => {
    setMarkedTexts(markedTexts.filter(m => m.id !== id));
  };

  // 下载重点标记内容
  const downloadMarkedTexts = () => {
    if (markedTexts.length === 0 || !selectedLesson) return;

    const lessonTitle = selectedLesson.title;
    const author = selectedLesson.author;
    const date = new Date().toLocaleDateString('zh-CN');

    // 按照分类组织内容
    const groupedByType = markedTexts.reduce((acc, item) => {
      if (!acc[item.type]) {
        acc[item.type] = [];
      }
      acc[item.type].push(item);
      return acc;
    }, {} as Record<string, any[]>);

    // 生成Markdown内容
    let markdown = `# ${lessonTitle} - 重点标记\n\n`;
    markdown += `**作者：** ${author}\n`;
    markdown += `**日期：** ${date}\n\n`;
    markdown += `---\n\n`;

    // 按分类输出
    KNOWLEDGE_TYPES.forEach((knowledgeType) => {
      const items = groupedByType[knowledgeType.name];
      if (items && items.length > 0) {
        markdown += `## ${knowledgeType.name}\n\n`;
        items.forEach((item: any, index: number) => {
          markdown += `${index + 1}. ${item.text}\n`;
          markdown += `   *标记时间：${item.time}*\n\n`;
        });
        markdown += `---\n\n`;
      }
    });

    // 创建Blob并下载
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lessonTitle}-重点标记-${date}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 刷新预习疑问
  const refreshQuestions = () => {
    const storedQuestions = localStorage.getItem('previewQuestions');
    if (storedQuestions) {
      setPreviewQuestions(JSON.parse(storedQuestions));
    } else {
      setPreviewQuestions([]);
    }
  };

  // 标记单个疑问已解决
  const handleQuestionSolved = (questionId: number) => {
    const updatedQuestions = previewQuestions.filter(q => q.id !== questionId);
    setPreviewQuestions(updatedQuestions);
    localStorage.setItem('previewQuestions', JSON.stringify(updatedQuestions));

    // 如果删除的是当前选中的疑问，清空解答区域
    if (selectedQuestion?.id === questionId) {
      setSelectedQuestion(null);
      setQuestionAnswer('');
    }

    // 显示成功提示
    setNoConfusionMessage(true);
    setTimeout(() => {
      setNoConfusionMessage(false);
    }, 2000);
  };

  // 解答疑问（流式输出）
  const answerQuestion = async (question: any) => {
    if (!selectedLesson) return;

    setSelectedQuestion(question);
    setIsAnswering(true);
    setQuestionAnswer('');

    try {
      const response = await fetch('/api/answer-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          lessonAuthor: selectedLesson.author,
          lessonCategory: selectedLesson.category,
          question: question.text,
        }),
      });

      if (!response.ok) {
        throw new Error('解答失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setQuestionAnswer((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('解答疑问失败:', error);
      setQuestionAnswer('解答失败，请稍后重试');
    } finally {
      setIsAnswering(false);
    }
  };

  // 生成知识点归纳（流式输出）
  const generateKnowledgeSummary = async () => {
    if (!selectedLesson) return;

    setIsGeneratingSummary(true);
    setKnowledgeSummary('');

    try {
      const response = await fetch('/api/knowledge-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          lessonAuthor: selectedLesson.author,
          lessonCategory: selectedLesson.category,
          markedTexts: markedTexts,
        }),
      });

      if (!response.ok) {
        throw new Error('生成失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setKnowledgeSummary((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('生成知识点归纳失败:', error);
      setKnowledgeSummary('生成失败，请稍后重试');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // 下载知识点归纳
  const downloadKnowledgeSummary = () => {
    if (!knowledgeSummary || !selectedLesson) return;

    const lessonTitle = selectedLesson.title;
    const author = selectedLesson.author;
    const date = new Date().toLocaleDateString('zh-CN');

    // 生成Markdown内容
    let markdown = `# ${lessonTitle} - 知识点归纳\n\n`;
    markdown += `**作者：** ${author}\n`;
    markdown += `**日期：** ${date}\n\n`;
    markdown += `---\n\n`;
    markdown += knowledgeSummary;

    // 创建Blob并下载
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${lessonTitle}-知识点归纳-${date}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* 左侧：作者创作背景 */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              作者创作背景
            </CardTitle>
            <CardDescription>了解作者和作品的创作背景，深入理解课文</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 课文选择 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">选择课文</label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshLessons}
                  className="h-8 px-2"
                  title="刷新课文列表"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
              <Select
                value={selectedLesson?.id?.toString() || ''}
                onValueChange={handleSelectLesson}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请先在课前模块添加课文" />
                </SelectTrigger>
                <SelectContent>
                  {customLessons.length === 0 ? (
                    <SelectItem value="none" disabled>
                      暂无课文，请先在课前模块添加
                    </SelectItem>
                  ) : (
                    customLessons.map((lesson) => (
                      <SelectItem key={lesson.id} value={lesson.id.toString()}>
                        {lesson.title} - {lesson.author}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedLesson && (
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selectedLesson.category}</Badge>
                <Badge variant="secondary">{selectedLesson.author}</Badge>
              </div>
            )}

            <Separator />

            {/* 生成按钮 */}
            {selectedLesson && (
              <Button
                onClick={() => generateAuthorBackground(selectedLesson)}
                disabled={isGenerating}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    正在生成创作背景...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    重新生成创作背景
                  </>
                )}
              </Button>
            )}

            {/* 作者创作背景内容 */}
            <ScrollArea className="h-[300px] rounded-md border p-4">
              {isGenerating && !authorBackground ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  正在生成创作背景...
                </div>
              ) : authorBackground ? (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  {authorBackground.split('\n').map((paragraph, index) => {
                    if (paragraph.startsWith('## ')) {
                      return (
                        <h2 key={index} className="text-lg font-semibold mt-6 mb-3">
                          {paragraph.replace('## ', '')}
                        </h2>
                      );
                    } else if (paragraph.startsWith('### ')) {
                      return (
                        <h3 key={index} className="text-base font-semibold mt-4 mb-2">
                          {paragraph.replace('### ', '')}
                        </h3>
                      );
                    } else if (paragraph.startsWith('- ')) {
                      return (
                        <li key={index} className="ml-4 my-1">
                          {paragraph.replace('- ', '')}
                        </li>
                      );
                    } else if (paragraph.trim()) {
                      return (
                        <p key={index} className="my-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                          {paragraph}
                        </p>
                      );
                    }
                    return null;
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <BookOpen className="h-12 w-12 mb-2 opacity-50" />
                  <p className="text-sm">选择课文后，点击按钮生成作者创作背景</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* 重点标记区 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  重点标记
                </CardTitle>
                <CardDescription>标记重点内容并分类</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadMarkedTexts}
                disabled={markedTexts.length === 0}
                className="h-8"
              >
                <Download className="h-4 w-4 mr-1" />
                下载
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="输入重点内容..."
                value={highlightText}
                onChange={(e) => setHighlightText(e.target.value)}
              />
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="选择分类" />
                </SelectTrigger>
                <SelectContent>
                  {KNOWLEDGE_TYPES.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={addMarkedText} disabled={!highlightText.trim() || !selectedType}>
                <Tag className="h-4 w-4 mr-2" />
                标记
              </Button>
            </div>

            <ScrollArea className="h-[150px] rounded-md border p-4">
              <div className="space-y-3">
                {markedTexts.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    暂无标记内容
                  </div>
                ) : (
                  markedTexts.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg border transition-colors hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <Badge className={item.color}>{item.type}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMarkedText(item.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{item.text}</p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                        <Clock className="h-3 w-3" />
                        {item.time}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* 右侧：人物形象分析 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            人物形象分析
          </CardTitle>
          <CardDescription>分析课文中的人物形象，深入理解角色</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 生成人物列表按钮 */}
          {selectedLesson && (
            <Button
              onClick={generateCharacterList}
              disabled={isGeneratingCharacters}
              className="w-full"
              variant="outline"
            >
              {isGeneratingCharacters ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  正在获取人物列表...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  获取人物列表
                </>
              )}
            </Button>
          )}

          {characters.length > 0 && (
            <>
              <Separator />
              {/* 人物列表 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <User className="h-4 w-4" />
                  点击人物查看分析
                </div>
                <ScrollArea className="h-[200px] rounded-md border p-2">
                  <div className="grid gap-2">
                    {characters.map((character, index) => (
                      <Button
                        key={index}
                        variant={selectedCharacter === character ? 'default' : 'outline'}
                        className="w-full justify-start h-auto py-3 px-4"
                        onClick={() => analyzeCharacter(character)}
                        disabled={isAnalyzingCharacter}
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>{character}</span>
                          </div>
                          {selectedCharacter === character ? (
                            <ChevronRight className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4 opacity-0" />
                          )}
                        </div>
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </>
          )}

          {characters.length > 0 && <Separator />}

          {/* 人物形象分析内容 */}
          <ScrollArea className="h-[450px] rounded-md border p-4">
            {isAnalyzingCharacter && !characterAnalysis ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                正在分析人物形象...
              </div>
            ) : characterAnalysis ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {characterAnalysis.split('\n').map((paragraph, index) => {
                  if (paragraph.startsWith('## ')) {
                    return (
                      <h2 key={index} className="text-lg font-semibold mt-6 mb-3">
                        {paragraph.replace('## ', '')}
                      </h2>
                    );
                  } else if (paragraph.startsWith('### ')) {
                    return (
                      <h3 key={index} className="text-base font-semibold mt-4 mb-2">
                        {paragraph.replace('### ', '')}
                      </h3>
                    );
                  } else if (paragraph.startsWith('- ')) {
                    return (
                      <li key={index} className="ml-4 my-1">
                        {paragraph.replace('- ', '')}
                      </li>
                    );
                  } else if (paragraph.trim()) {
                    return (
                      <p key={index} className="my-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            ) : characters.length > 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <User className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">点击上方人物查看形象分析</p>
              </div>
            ) : selectedLesson ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Users className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">点击"获取人物列表"开始分析</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <BookOpen className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">请先选择课文</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* 解惑板块 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            解惑
          </CardTitle>
          <CardDescription>解答预习过程中遇到的疑问</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 刷新按钮 */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {previewQuestions.length > 0 ? `共有 ${previewQuestions.length} 个疑问` : '暂无预习疑问'}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshQuestions}
              className="h-8 px-2"
              title="刷新疑问列表"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          {/* 已解决提示消息 */}
          {noConfusionMessage && (
            <div className="p-2 rounded-lg bg-green-50 border border-green-200 dark:bg-green-950/30 dark:border-green-900">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <div className="h-4 w-4 rounded-full bg-green-200 dark:bg-green-900 flex items-center justify-center">
                  <svg className="h-2.5 w-2.5 text-green-700 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-xs font-medium">已标记为已解决</span>
              </div>
            </div>
          )}

          <Separator />

          {/* 疑问列表 */}
          <ScrollArea className="h-[150px] rounded-md border p-4">
            <div className="space-y-2">
              {previewQuestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <HelpCircle className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm">暂无预习疑问</p>
                  <p className="text-xs mt-1">请先在课前模块添加疑问</p>
                </div>
              ) : (
                previewQuestions.map((question) => (
                  <div
                    key={question.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      selectedQuestion?.id === question.id
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700'
                        : 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900 hover:border-yellow-300 dark:hover:border-yellow-700'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {/* 没有疑惑按钮 */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuestionSolved(question.id);
                        }}
                        className="h-6 w-6 p-0 flex-shrink-0 mt-0.5 text-green-600 hover:bg-green-100 hover:text-green-700 dark:text-green-400 dark:hover:bg-green-950/30"
                        title="标记为没有疑惑"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </Button>

                      <HelpCircle
                        className="h-4 w-4 flex-shrink-0 mt-0.5 text-yellow-600 dark:text-yellow-400 cursor-pointer"
                        onClick={() => answerQuestion(question)}
                      />
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => answerQuestion(question)}
                      >
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 line-clamp-2">
                          {question.text}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="h-3 w-3" />
                          {question.time}
                        </div>
                      </div>
                      {selectedQuestion?.id === question.id && (
                        <ChevronRight className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* 解答区域 */}
          {selectedQuestion && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400">
                <Lightbulb className="h-4 w-4" />
                解答
              </div>
              <ScrollArea className="h-[250px] rounded-md border p-4 bg-white dark:bg-gray-900">
                {isAnswering && !questionAnswer ? (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    正在生成解答...
                  </div>
                ) : questionAnswer ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    {questionAnswer.split('\n').map((paragraph, index) => {
                      if (paragraph.startsWith('## ')) {
                        return (
                          <h3 key={index} className="text-lg font-bold mt-6 mb-3">
                            {paragraph.replace('## ', '')}
                          </h3>
                        );
                      } else if (paragraph.startsWith('### ')) {
                        return (
                          <h4 key={index} className="text-base font-semibold mt-4 mb-2">
                            {paragraph.replace('### ', '')}
                          </h4>
                        );
                      } else if (paragraph.startsWith('- ')) {
                        return (
                          <li key={index} className="ml-4 my-1">
                            {paragraph.replace('- ', '')}
                          </li>
                        );
                      } else if (paragraph.startsWith('**')) {
                        const text = paragraph.replace(/\*\*/g, '');
                        return (
                          <p key={index} className="my-2 font-semibold text-gray-700 dark:text-gray-300">
                            {text}
                          </p>
                        );
                      } else if (paragraph.trim()) {
                        return (
                          <p key={index} className="my-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                            {paragraph}
                          </p>
                        );
                      }
                      return null;
                    })}
                  </div>
                ) : null}
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 归纳板块 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                归纳
              </CardTitle>
              <CardDescription>智能总结课文的核心知识点</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadKnowledgeSummary}
              disabled={!knowledgeSummary}
              className="h-8"
            >
              <Download className="h-4 w-4 mr-1" />
              下载
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 生成知识点归纳按钮 */}
          {selectedLesson && (
            <Button
              onClick={generateKnowledgeSummary}
              disabled={isGeneratingSummary}
              className="w-full"
            >
              {isGeneratingSummary ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  正在生成知识点归纳...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  生成知识点归纳
                </>
              )}
            </Button>
          )}

          <Separator />

          {/* 知识点归纳内容 */}
          <ScrollArea className="h-[400px] rounded-md border p-4">
            {isGeneratingSummary && !knowledgeSummary ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                正在生成知识点归纳...
              </div>
            ) : knowledgeSummary ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {knowledgeSummary.split('\n').map((paragraph, index) => {
                  if (paragraph.startsWith('## ')) {
                    return (
                      <h2 key={index} className="text-lg font-semibold mt-6 mb-3">
                        {paragraph.replace('## ', '')}
                      </h2>
                    );
                  } else if (paragraph.startsWith('### ')) {
                    return (
                      <h3 key={index} className="text-base font-semibold mt-4 mb-2">
                        {paragraph.replace('### ', '')}
                      </h3>
                    );
                  } else if (paragraph.startsWith('- ')) {
                    return (
                      <li key={index} className="ml-4 my-1">
                        {paragraph.replace('- ', '')}
                      </li>
                    );
                  } else if (paragraph.trim()) {
                    return (
                      <p key={index} className="my-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            ) : selectedLesson ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Sparkles className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">点击按钮生成知识点归纳</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <BookOpen className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">请先选择课文</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

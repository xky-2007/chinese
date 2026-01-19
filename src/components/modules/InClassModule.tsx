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
  MessageSquare,
  Send,
  Trash2,
  Tag,
  Clock,
  Loader2,
  Sparkles,
  History,
  RefreshCw,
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
  const [qaList, setQAList] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [highlightText, setHighlightText] = useState('');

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

  // 保存课文选择
  const handleSelectLesson = (lessonId: string) => {
    const lesson = customLessons.find(l => l.id === parseInt(lessonId));
    if (lesson) {
      setSelectedLesson(lesson);
      localStorage.setItem('selectedLesson', JSON.stringify(lesson));
      generateAuthorBackground(lesson);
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

  // 问答功能
  const submitQuestion = () => {
    if (newQuestion.trim()) {
      setQAList([
        ...qaList,
        {
          id: Date.now(),
          question: newQuestion,
          answers: [],
          time: new Date().toLocaleString(),
        },
      ]);
      setNewQuestion('');
    }
  };

  const addAnswer = (qaId: number, answer: string) => {
    if (answer.trim()) {
      setQAList(qaList.map(qa =>
        qa.id === qaId
          ? {
              ...qa,
              answers: [...qa.answers, { text: answer, time: new Date().toLocaleTimeString() }],
            }
          : qa
      ));
    }
  };

  const deleteQA = (id: number) => {
    setQAList(qaList.filter(qa => qa.id !== id));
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
            <ScrollArea className="h-[400px] rounded-md border p-4">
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
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              重点标记
            </CardTitle>
            <CardDescription>标记重点内容并分类</CardDescription>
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

            <ScrollArea className="h-[200px] rounded-md border p-4">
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

      {/* 右侧：互动问答 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            互动问答
          </CardTitle>
          <CardDescription>记录课堂讨论和问题解答</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="输入问题..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitQuestion()}
            />
            <Button onClick={submitQuestion} disabled={!newQuestion.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="h-[700px] rounded-md border p-4">
            <div className="space-y-4">
              {qaList.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  暂无问答记录
                </div>
              ) : (
                qaList.map((qa) => (
                  <div key={qa.id} className="p-4 rounded-lg border bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">问题</Badge>
                          <span className="text-xs text-gray-400">{qa.time}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {qa.question}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteQA(qa.id)}
                        className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="space-y-2 mt-3">
                      {qa.answers.map((answer: any, idx: number) => (
                        <div key={idx} className="pl-4 border-l-2 border-blue-500">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 text-xs">
                              解答
                            </Badge>
                            <span className="text-xs text-gray-400">{answer.time}</span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{answer.text}</p>
                        </div>
                      ))}
                    </div>

                    <Input
                      placeholder="添加解答..."
                      className="mt-3"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addAnswer(qa.id, e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

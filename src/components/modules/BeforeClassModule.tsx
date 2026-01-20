'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Search, Plus, Book, FileText, HelpCircle, Check, Trash2, Save, Loader2, Sparkles, Mic, ExternalLink, FileText as FileIcon, AlertCircle } from 'lucide-react';

export default function BeforeClassModule() {
  const [customLessons, setCustomLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewList, setPreviewList] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // 朗读功能状态
  const [readingLinks, setReadingLinks] = useState<any[]>([]);
  const [isSearchingReading, setIsSearchingReading] = useState(false);
  const [readingLinksSummary, setReadingLinksSummary] = useState('');
  const [readingLinksError, setReadingLinksError] = useState('');
  const [showAddAudioLink, setShowAddAudioLink] = useState(false);
  const [newAudioLink, setNewAudioLink] = useState({ title: '', url: '', siteName: '' });

  // 添加自定义课文表单状态
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', author: '' });

  // 从 localStorage 加载课文列表
  useEffect(() => {
    const storedLessons = localStorage.getItem('customLessons');
    if (storedLessons) {
      setCustomLessons(JSON.parse(storedLessons));
    }

    // 加载预习疑问
    const storedQuestions = localStorage.getItem('previewQuestions');
    if (storedQuestions) {
      setQuestions(JSON.parse(storedQuestions));
    }
  }, []);

  // 预习清单模板
  // 生成预习清单模板
  const generatePreviewList = (lesson: any) => [
    { id: '1', text: '朗读课文，感受语言之美', completed: false },
    { id: '2', text: `了解作者${lesson.author || '未知'}的生平及创作背景`, completed: false },
    { id: '3', text: '标注生字词，理解字词含义', completed: false },
    { id: '4', text: '概括文章主要内容和主旨', completed: false },
    { id: '5', text: '记录自己的疑问和思考', completed: false },
  ];

  // 添加自定义课文
  const addCustomLesson = () => {
    if (newLesson.title.trim() && newLesson.author.trim()) {
      const lesson = {
        id: Date.now(),
        title: newLesson.title,
        author: newLesson.author,
        createdAt: new Date().toLocaleString(),
      };
      const updatedLessons = [...customLessons, lesson];
      setCustomLessons(updatedLessons);
      // 保存到 localStorage
      localStorage.setItem('customLessons', JSON.stringify(updatedLessons));
      setNewLesson({ title: '', author: '' });
      setShowAddLesson(false);
    }
  };

  // 删除自定义课文
  const deleteCustomLesson = (id: number) => {
    const newLessons = customLessons.filter(l => l.id !== id);
    setCustomLessons(newLessons);
    if (selectedLesson?.id === id) {
      setSelectedLesson(null);
      setPreviewList([]);
    }
    // 更新 localStorage
    localStorage.setItem('customLessons', JSON.stringify(newLessons));
  };

  // 选择课文
  const selectLesson = (lesson: any) => {
    setSelectedLesson(lesson);
    setPreviewList(generatePreviewList(lesson));
    setCompletedTasks(new Set());
    // 自动生成生字词和知识点
    generateStudyContent(lesson);
    // 搜索朗读链接
    searchReadingLinks(lesson);
  };

  // 生成生字词和知识点（流式输出）
  const generateStudyContent = async (lesson: any) => {
    setIsGenerating(true);
    setGeneratedContent('');

    try {
      const response = await fetch('/api/generate-study-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          lessonAuthor: lesson.author,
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
                setGeneratedContent((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('生成内容失败:', error);
      setGeneratedContent('生成失败，请稍后重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 搜索朗读链接
  const searchReadingLinks = async (lesson: any) => {
    setIsSearchingReading(true);
    setReadingLinks([]);
    setReadingLinksSummary('');
    setReadingLinksError('');

    try {
      const response = await fetch('/api/search-reading-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: lesson.title,
          lessonAuthor: lesson.author,
        }),
      });

      const result = await response.json();

      if (result.success && result.data && result.data.readingLinks.length > 0) {
        setReadingLinks(result.data.readingLinks);
        setReadingLinksSummary(result.data.summary || '');
        setReadingLinksError('');
      } else {
        setReadingLinks([]);
        setReadingLinksSummary('');
        setReadingLinksError(result.error || result.message || '未找到相关朗读音频');
      }
    } catch (error) {
      console.error('搜索朗读链接失败:', error);
      setReadingLinks([]);
      setReadingLinksSummary('');
      setReadingLinksError('搜索失败，请检查网络连接后重试');
    } finally {
      setIsSearchingReading(false);
    }
  };

  // 添加自定义音频链接
  const addCustomAudioLink = () => {
    if (newAudioLink.title && newAudioLink.url) {
      const customLink = {
        title: newAudioLink.title,
        url: newAudioLink.url,
        siteName: newAudioLink.siteName || '自定义',
        snippet: '用户自定义添加的音频资源',
        isCustom: true,
      };
      setReadingLinks(prev => [customLink, ...prev]);
      setNewAudioLink({ title: '', url: '', siteName: '' });
      setShowAddAudioLink(false);
    }
  };

  // 删除自定义音频链接
  const removeCustomAudioLink = (index: number) => {
    setReadingLinks(prev => prev.filter((_, i) => i !== index));
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const addQuestion = () => {
    if (newQuestion.trim()) {
      const newQuestions = [...questions, { id: Date.now(), text: newQuestion, time: new Date().toLocaleString() }];
      setQuestions(newQuestions);
      // 保存到 localStorage
      localStorage.setItem('previewQuestions', JSON.stringify(newQuestions));
      setNewQuestion('');
    }
  };

  const deleteQuestion = (id: number) => {
    const newQuestions = questions.filter(q => q.id !== id);
    setQuestions(newQuestions);
    // 保存到 localStorage
    localStorage.setItem('previewQuestions', JSON.stringify(newQuestions));
  };

  const filteredLessons = customLessons.filter(lesson =>
    lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lesson.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* 左侧：课文选择与预习清单 */}
      <div className="space-y-6">
        {/* 课文选择 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Book className="h-5 w-5" />
                我的课文
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddLesson(!showAddLesson)}
                className="h-8 px-2"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </CardTitle>
            <CardDescription>添加并选择要预习的课文</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 添加自定义课文表单 */}
            {showAddLesson && (
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-3">
                <Input
                  placeholder="课文标题..."
                  value={newLesson.title}
                  onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                />
                <Input
                  placeholder="作者..."
                  value={newLesson.author}
                  onChange={(e) => setNewLesson({ ...newLesson, author: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={addCustomLesson} 
                    className="flex-1"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    保存课文
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddLesson(false);
                      setNewLesson({ title: '', author: '' });
                    }}
                  >
                    取消
                  </Button>
                </div>
              </div>
            )}

            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索课文或作者..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* 自定义课文列表 */}
            {filteredLessons.length === 0 && !showAddLesson ? (
              <div className="text-center py-12 text-gray-400">
                <Book className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>暂无课文</p>
                <p className="text-xs mt-2">点击右上角 + 添加课文</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {filteredLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedLesson?.id === lesson.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-500'
                        : 'bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                    onClick={() => selectLesson(lesson)}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="font-medium text-sm flex-1 truncate">{lesson.title}</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCustomLesson(lesson.id);
                        }}
                        className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      作者：{lesson.author}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {selectedLesson && (
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg">{selectedLesson.title}</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  作者：{selectedLesson.author}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 课文朗读 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" />
              课文朗读
            </CardTitle>
            <CardDescription>根据选择的课文自动搜索朗读资源</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 当前课文信息 */}
            {selectedLesson && (
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
                <div className="flex items-center gap-2 mb-2">
                  <FileIcon className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">当前课文</span>
                </div>
                <p className="text-sm font-semibold">{selectedLesson.title}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  作者：{selectedLesson.author}
                </p>
              </div>
            )}

            {!selectedLesson && (
              <div className="text-center py-8 text-gray-400">
                <Mic className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>请先选择课文</p>
              </div>
            )}

            {/* 搜索中状态 */}
            {selectedLesson && isSearchingReading && (
              <div className="flex items-center justify-center py-8 text-gray-400">
                <Loader2 className="h-6 w-6 mr-2 animate-spin" />
                <span>正在搜索朗读资源...</span>
              </div>
            )}

            {/* 朗读链接列表 */}
            {selectedLesson && !isSearchingReading && readingLinks.length >= 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {readingLinks.length > 0 ? `找到 ${readingLinks.length} 个朗读资源` : '朗读资源'}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowAddAudioLink(!showAddAudioLink)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      添加音频链接
                    </Button>
                    {readingLinks.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => searchReadingLinks(selectedLesson)}
                      >
                        <Search className="h-3 w-3 mr-1" />
                        重新搜索
                      </Button>
                    )}
                  </div>
                </div>

                {/* 添加音频链接表单 */}
                {showAddAudioLink && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                        音频标题 *
                      </label>
                      <input
                        type="text"
                        value={newAudioLink.title}
                        onChange={(e) => setNewAudioLink({ ...newAudioLink, title: e.target.value })}
                        placeholder="例如：荷塘月色 朗读音频"
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                        音频链接 * (MP3/WAV等音频文件URL)
                      </label>
                      <input
                        type="text"
                        value={newAudioLink.url}
                        onChange={(e) => setNewAudioLink({ ...newAudioLink, url: e.target.value })}
                        placeholder="https://example.com/audio.mp3"
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                        来源网站（可选）
                      </label>
                      <input
                        type="text"
                        value={newAudioLink.siteName}
                        onChange={(e) => setNewAudioLink({ ...newAudioLink, siteName: e.target.value })}
                        placeholder="例如：喜马拉雅"
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" onClick={addCustomAudioLink}>
                        确认添加
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setShowAddAudioLink(false)}>
                        取消
                      </Button>
                    </div>
                  </div>
                )}

                {readingLinksSummary && (
                  <div className="text-sm text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-950 p-3 rounded-lg border border-blue-100 dark:border-blue-900">
                    {readingLinksSummary}
                  </div>
                )}
                {readingLinks.map((link, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-sm font-medium flex-1 line-clamp-2">
                        {link.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs flex-shrink-0">
                          {link.siteName || '来源'}
                        </Badge>
                        {link.isCustom && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                            onClick={() => removeCustomAudioLink(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                      {link.snippet}
                    </p>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      打开朗读链接
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* 无搜索结果或搜索失败 */}
            {selectedLesson && !isSearchingReading && readingLinks.length === 0 && (
              <div className="text-center py-8">
                {readingLinksError ? (
                  <div className="space-y-3">
                    <AlertCircle className="h-12 w-12 mx-auto mb-3 text-amber-500" />
                    <p className="text-gray-700 dark:text-gray-300 font-medium">未找到朗读音频</p>
                    <div className="text-sm text-gray-600 dark:text-gray-400 bg-amber-50 dark:bg-amber-950 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                      {readingLinksError}
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">您可以尝试：</p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowAddAudioLink(true)}
                        className="text-xs"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        手动添加音频链接
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-gray-400">
                    <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>暂无朗读资源</p>
                    <p className="text-xs mt-2">点击"添加音频链接"或"重新搜索"获取资源</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 右侧：生字词与知识点展示、疑问提交 */}
      <div className="space-y-6">
        {/* 生字词与知识点 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              生字词与知识点
            </CardTitle>
            <CardDescription>
              {isGenerating ? '正在生成内容...' : '根据课文自动生成的学习要点'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isGenerating && (
              <div className="flex items-center justify-center py-8 text-gray-400">
                <Loader2 className="h-6 w-6 mr-2 animate-spin" />
                <span>AI 正在分析课文，生成生字词和知识点...</span>
              </div>
            )}

            {!selectedLesson && !isGenerating && (
              <div className="text-center py-8 text-gray-400">
                <Sparkles className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>请先选择课文</p>
              </div>
            )}

            {selectedLesson && !isGenerating && generatedContent && (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {generatedContent.split('\n').map((line, index) => {
                  if (line.startsWith('##')) {
                    return (
                      <h3 key={index} className="text-lg font-bold mt-6 mb-3 text-blue-600 dark:text-blue-400">
                        {line.replace(/##\s*/, '')}
                      </h3>
                    );
                  } else if (line.startsWith('###')) {
                    return (
                      <h4 key={index} className="text-md font-semibold mt-4 mb-2 text-gray-700 dark:text-gray-300">
                        {line.replace(/###\s*/, '')}
                      </h4>
                    );
                  } else if (line.startsWith('-')) {
                    return (
                      <li key={index} className="ml-4 list-disc text-gray-600 dark:text-gray-400 mb-1">
                        {line.replace(/-\s*/, '')}
                      </li>
                    );
                  } else if (line.startsWith('---')) {
                    return <hr key={index} className="my-4 border-gray-200 dark:border-gray-700" />;
                  } else if (line.trim()) {
                    return (
                      <p key={index} className="text-gray-600 dark:text-gray-400 mb-2 leading-relaxed">
                        {line}
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 预习疑问提交 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              预习疑问
            </CardTitle>
            <CardDescription>记录预习过程中遇到的问题</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="输入你的疑问，点击添加按钮保存..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              rows={3}
            />
            <Button onClick={addQuestion} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              添加疑问
            </Button>

            <Separator />

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {questions.length === 0 ? (
                <div className="text-center py-4 text-gray-400 text-sm">
                  暂无疑问
                </div>
              ) : (
                questions.map((question) => (
                  <div
                    key={question.id}
                    className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-sm flex-1">{question.text}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteQuestion(question.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        删除
                      </Button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{question.time}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

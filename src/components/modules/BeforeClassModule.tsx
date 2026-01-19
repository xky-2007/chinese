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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, Book, FileText, HelpCircle, Check, Trash2, Save, Loader2, Sparkles, Mic, Play, Pause, Volume2, Settings2 } from 'lucide-react';

// 课文分类
const LESSON_CATEGORIES = ['诗词', '散文', '古文', '现代文', '议论文', '说明文', '小说'];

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
  const [lessonContent, setLessonContent] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('zh_female_xueayi_saturn_bigtts');
  const [speechRate, setSpeechRate] = useState(0);
  const [loudnessRate, setLoudnessRate] = useState(0);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUri, setAudioUri] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  // 可用音色列表
  const VOICES = [
    { id: 'zh_female_xueayi_saturn_bigtts', name: '儿童有声书', desc: '温柔亲切，适合课文朗读' },
    { id: 'zh_female_xiaohe_uranus_bigtts', name: '小禾', desc: '标准女声，通用性强' },
    { id: 'zh_female_vv_uranus_bigtts', name: 'Vivi', desc: '中英双语，知性大方' },
    { id: 'zh_male_m191_uranus_bigtts', name: '云舟', desc: '男声，沉稳厚重' },
    { id: 'zh_male_taocheng_uranus_bigtts', name: '小天', desc: '男声，年轻活力' },
    { id: 'zh_female_meilinvyou_saturn_bigtts', name: '迷人女友', desc: '柔美动人，情感丰富' },
    { id: 'zh_male_dayi_saturn_bigtts', name: '大一', desc: '男声，视频配音' },
    { id: 'saturn_zh_female_cancan_tob', name: '知性灿灿', desc: '知性优雅，适合散文' },
  ];

  // 添加自定义课文表单状态
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', author: '', category: '' });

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
    if (newLesson.title.trim() && newLesson.author.trim() && newLesson.category) {
      const lesson = {
        id: Date.now(),
        title: newLesson.title,
        author: newLesson.author,
        category: newLesson.category,
        createdAt: new Date().toLocaleString(),
      };
      setCustomLessons([...customLessons, lesson]);
      setNewLesson({ title: '', author: '', category: '' });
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
  };

  // 选择课文
  const selectLesson = (lesson: any) => {
    setSelectedLesson(lesson);
    setPreviewList(generatePreviewList(lesson));
    setCompletedTasks(new Set());
    // 自动生成生字词和知识点
    generateStudyContent(lesson);
    // 清空朗读内容
    setAudioUri('');
    setIsPlaying(false);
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

  // 生成朗读音频
  const generateAudio = async () => {
    if (!lessonContent.trim()) {
      alert('请先输入课文内容');
      return;
    }

    setIsGeneratingAudio(true);
    setAudioUri('');
    setIsPlaying(false);

    try {
      const response = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: lessonContent,
          speaker: selectedVoice,
          speechRate,
          loudnessRate,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setAudioUri(result.audioUri);
      } else {
        alert(result.error || '生成失败，请稍后重试');
      }
    } catch (error) {
      console.error('生成音频失败:', error);
      alert('生成音频失败，请稍后重试');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // 播放音频
  const playAudio = () => {
    if (!audioUri) return;
    const audio = new Audio(audioUri);
    audio.onended = () => setIsPlaying(false);
    audio.play();
    setIsPlaying(true);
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
      setQuestions([...questions, { id: Date.now(), text: newQuestion, time: new Date().toLocaleString() }]);
      setNewQuestion('');
    }
  };

  const deleteQuestion = (id: number) => {
    setQuestions(questions.filter(q => q.id !== id));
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
                <Select
                  value={newLesson.category}
                  onValueChange={(value) => setNewLesson({ ...newLesson, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择分类" />
                  </SelectTrigger>
                  <SelectContent>
                    {LESSON_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button onClick={addCustomLesson} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    保存课文
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddLesson(false);
                      setNewLesson({ title: '', author: '', category: '' });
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
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Badge variant="outline" className="text-xs">
                          {lesson.category}
                        </Badge>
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
                  <Badge variant="secondary">{selectedLesson.category}</Badge>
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
            <CardDescription>输入课文内容，生成情感朗读</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="请输入或粘贴课文内容..."
              value={lessonContent}
              onChange={(e) => setLessonContent(e.target.value)}
              rows={8}
              className="resize-none"
            />

            {/* 情感参数设置 */}
            <div className="p-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border border-purple-200 dark:border-purple-900 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-purple-700 dark:text-purple-300">
                <Settings2 className="h-4 w-4" />
                情感参数设置
              </div>

              {/* 音色选择 */}
              <div className="space-y-2">
                <Label className="text-sm">选择音色</Label>
                <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VOICES.map((voice) => (
                      <SelectItem key={voice.id} value={voice.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{voice.name}</span>
                          <span className="text-xs text-gray-500">{voice.desc}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 语速调整 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm">语速</Label>
                  <span className="text-xs text-gray-500">
                    {speechRate < 0 ? '慢速' : speechRate > 0 ? '快速' : '正常'}
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  step="10"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
              </div>

              {/* 音量调整 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm">音量</Label>
                  <span className="text-xs text-gray-500">
                    {loudnessRate < 0 ? '小声' : loudnessRate > 0 ? '大声' : '正常'}
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  step="10"
                  value={loudnessRate}
                  onChange={(e) => setLoudnessRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
              </div>
            </div>

            {/* 生成按钮 */}
            <Button
              onClick={generateAudio}
              disabled={!lessonContent.trim() || isGeneratingAudio}
              className="w-full"
              size="lg"
            >
              {isGeneratingAudio ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  正在生成音频...
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  生成朗读音频
                </>
              )}
            </Button>

            {/* 播放控制 */}
            {audioUri && (
              <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                    <Volume2 className="h-4 w-4" />
                    <span className="text-sm font-medium">音频已生成</span>
                  </div>
                  <Button
                    size="sm"
                    variant={isPlaying ? 'default' : 'outline'}
                    onClick={playAudio}
                    disabled={isPlaying}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 mr-2" />
                        播放中
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        播放
                      </>
                    )}
                  </Button>
                </div>
                <a
                  href={audioUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  点击下载音频文件
                </a>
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

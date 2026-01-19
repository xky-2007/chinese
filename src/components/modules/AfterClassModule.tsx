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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle2,
  ExternalLink,
  Trash2,
  Plus,
  AlertCircle,
  Award,
  TrendingUp,
  Loader2,
  Sparkles,
  RefreshCw,
  FileText,
  HelpCircle,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
  Calendar,
  Download,
} from 'lucide-react';

// 复习任务
const REVIEW_TASKS = [
  { id: '1', text: '整理课堂笔记', completed: false },
  { id: '2', text: '复习重点标记内容', completed: false },
  { id: '3', text: '完成课后习题', completed: false },
  { id: '4', text: '背诵重点段落', completed: false },
  { id: '5', text: '预习下一课内容', completed: false },
];

// 错题分类
const ERROR_TYPES = [
  { id: '1', name: '文言文翻译', color: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400' },
  { id: '2', name: '阅读理解', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400' },
  { id: '3', name: '作文表达', color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400' },
  { id: '4', name: '基础知识', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400' },
  { id: '5', name: '诗词鉴赏', color: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400' },
];

export default function AfterClassModule() {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [newMistake, setNewMistake] = useState({ question: '', answer: '', type: '' });
  const [selectedType, setSelectedType] = useState('');

  // 课文选择和阅读理解题相关状态
  const [customLessons, setCustomLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [comprehensionQuestions, setComprehensionQuestions] = useState('');
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [showAnswers, setShowAnswers] = useState<{ [key: number]: boolean }>({});
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [isLoadingMistakes, setIsLoadingMistakes] = useState(false);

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
    }
  }, []);

  // 加载错题列表
  useEffect(() => {
    const loadMistakes = async () => {
      if (selectedLesson) {
        setIsLoadingMistakes(true);
        try {
          const response = await fetch(`/api/review?lessonId=${selectedLesson.id}`);
          if (response.ok) {
            const data = await response.json();
            setMistakes(data.mistakes || []);
          }
        } catch (error) {
          console.error('加载错题失败:', error);
        } finally {
          setIsLoadingMistakes(false);
        }
      } else {
        setMistakes([]);
      }
    };

    loadMistakes();
  }, [selectedLesson]);

  // 刷新课文列表
  const refreshLessons = () => {
    const storedLessons = localStorage.getItem('customLessons');
    if (storedLessons) {
      setCustomLessons(JSON.parse(storedLessons));
    } else {
      setCustomLessons([]);
    }
  };

  // 生成阅读理解题
  const generateComprehensionQuestions = async () => {
    if (!selectedLesson) return;

    setIsGeneratingQuestions(true);
    setComprehensionQuestions('');
    setShowAnswers({});
    setShowAllAnswers(false);

    try {
      const response = await fetch('/api/generate-reading-comprehension', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          lessonAuthor: selectedLesson.author,
          lessonCategory: selectedLesson.category,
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
                setComprehensionQuestions((prev) => prev + parsed.content);
              }
            } catch (e) {
              console.error('解析数据失败:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('生成阅读理解题失败:', error);
      setComprehensionQuestions('生成失败，请稍后重试');
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  // 保存课文选择
  const handleSelectLesson = (lessonId: string) => {
    const lesson = customLessons.find(l => l.id === parseInt(lessonId));
    if (lesson) {
      setSelectedLesson(lesson);
      // 清空之前的题目
      setComprehensionQuestions('');
      setShowAnswers({});
      setShowAllAnswers(false);
    }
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

  const progress = (completedTasks.size / REVIEW_TASKS.length) * 100;

  const addMistake = async () => {
    if (newMistake.question.trim() && newMistake.answer.trim() && newMistake.type && selectedLesson) {
      const type = ERROR_TYPES.find(t => t.id === newMistake.type);
      try {
        const response = await fetch('/api/review', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'mistake',
            lessonId: selectedLesson.id,
            lessonTitle: selectedLesson.title,
            question: newMistake.question,
            answer: newMistake.answer,
            category: type?.name,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          setMistakes([
            ...mistakes,
            {
              id: result.id,
              question: newMistake.question,
              answer: newMistake.answer,
              type: type?.name,
              color: type?.color,
              date: new Date().toLocaleDateString(),
              reviewed: false,
            },
          ]);
          setNewMistake({ question: '', answer: '', type: '' });
        } else {
          console.error('添加错题失败');
        }
      } catch (error) {
        console.error('添加错题失败:', error);
      }
    }
  };

  const deleteMistake = async (id: number) => {
    try {
      const response = await fetch(`/api/review?id=${id}&type=mistake`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMistakes(mistakes.filter(m => m.id !== id));
      } else {
        console.error('删除错题失败');
      }
    } catch (error) {
      console.error('删除错题失败:', error);
    }
  };

  const toggleReviewed = async (id: number) => {
    try {
      const mistake = mistakes.find(m => m.id === id);
      if (!mistake) return;

      const response = await fetch('/api/review', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: id,
          type: 'mistake',
          reviewed: !mistake.reviewed,
        }),
      });

      if (response.ok) {
        setMistakes(
          mistakes.map(m => (m.id === id ? { ...m, reviewed: !m.reviewed } : m))
        );
      } else {
        console.error('更新错题状态失败');
      }
    } catch (error) {
      console.error('更新错题状态失败:', error);
    }
  };

  // 切换显示答案
  const toggleShowAnswer = (questionNum: number) => {
    setShowAnswers(prev => ({
      ...prev,
      [questionNum]: !prev[questionNum]
    }));
  };

  // 显示所有答案
  const toggleShowAllAnswers = () => {
    setShowAllAnswers(!showAllAnswers);
  };

  // 下载阅读理解题
  const downloadQuestions = () => {
    if (!comprehensionQuestions || !selectedLesson) return;

    // 解析题目
    const questions = parseQuestions(comprehensionQuestions);

    // 生成 Markdown 内容
    let markdownContent = `# ${selectedLesson.title} - 阅读理解题\n\n`;
    markdownContent += `**作者**：${selectedLesson.author}  \n`;
    markdownContent += `**分类**：${selectedLesson.category}  \n`;
    markdownContent += `**生成时间**：${new Date().toLocaleString()}\n\n`;
    markdownContent += `---\n\n`;

    questions.forEach((q, index) => {
      markdownContent += `## 第 ${q.id} 题\n\n`;
      markdownContent += `**题型**：${q.type}  \n`;
      markdownContent += `**能力层级**：${q.abilityLevel}  \n`;
      markdownContent += `**分值**：${q.points}分\n\n`;
      markdownContent += `**题干**：\n\n${q.stem}\n\n`;

      // 添加选择题选项
      if (q.type === '选择题' && q.options.length > 0) {
        markdownContent += `**选项**：\n\n`;
        q.options.forEach((opt: any) => {
          markdownContent += `${opt.letter}. ${opt.content}\n`;
        });
        markdownContent += `\n`;
      }

      // 添加答案
      if (q.type === '选择题' && q.answer) {
        markdownContent += `**答案**：${q.answer}\n\n`;
      } else if (q.type === '简答题' && q.referenceAnswer) {
        markdownContent += `**参考答案**：\n\n${q.referenceAnswer}\n\n`;
      }

      // 添加解析
      if (q.explanation) {
        markdownContent += `**解析**：\n\n${q.explanation}\n\n`;
      }

      markdownContent += `---\n\n`;
    });

    // 创建 Blob 对象
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });

    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedLesson.title}_阅读理解题.md`;

    // 触发下载
    document.body.appendChild(link);
    link.click();

    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 解析题目内容
  const parseQuestions = (content: string) => {
    // 按分隔线分割成多个题目
    const questions = content.split('---').filter(q => q.trim());

    console.log('========== 开始解析题目 ==========');
    console.log('原始内容长度:', content.length);
    console.log('分割后的题目数量:', questions.length);
    console.log('第一道题内容预览:', questions[0]?.substring(0, 200));

    return questions.map((q, index) => {
      const lines = q.split('\n').filter(line => line.trim());

      console.log(`\n--- 解析第 ${index + 1} 道题 ---`);
      console.log('题目内容预览:', q.substring(0, 300));
      console.log('有效行数:', lines.length);
      console.log('前5行内容:', lines.slice(0, 5));

      let question: any = {
        id: index + 1,
        type: '',
        abilityLevel: '',
        points: 0,
        stem: '',
        options: [],
        answer: '',
        referenceAnswer: '',
        explanation: ''
      };

      let isInExplanation = false;
      let isInReferenceAnswer = false;
      let isInOptions = false;
      let explanationLines: string[] = [];
      let refAnswerLines: string[] = [];

      lines.forEach((line) => {
        // 解析题型
        const typeMatch = line.match(/【题型】(.+?)（(\d+)分）/);
        if (typeMatch) {
          question.type = typeMatch[1];
          question.points = parseInt(typeMatch[2]);
        }

        // 解析能力层级
        const levelMatch = line.match(/【能力层级】(.+)/);
        if (levelMatch) {
          question.abilityLevel = levelMatch[1];
        }

        // 解析题干
        const stemMatch = line.match(/【题干】\s*(.+)/);
        if (stemMatch) {
          question.stem = stemMatch[1].trim();
          return;
        }

        // 解析答案（选择题）
        const answerMatch = line.match(/【答案】\s*([A-D])/);
        if (answerMatch) {
          question.answer = answerMatch[1].trim();
          isInOptions = false;
          return;
        }

        // 解析参考答案（简答题）- 开始标记
        if (line.includes('【参考答案】')) {
          isInOptions = false;
          isInReferenceAnswer = true;
          const content = line.replace(/【参考答案】/, '').trim();
          if (content) {
            refAnswerLines.push(content);
          }
          return;
        }

        // 解析参考答案内容
        if (isInReferenceAnswer && !line.includes('【解析】')) {
          refAnswerLines.push(line.trim());
          return;
        }

        // 解析解析 - 开始标记
        if (line.includes('【解析】')) {
          isInOptions = false;
          isInReferenceAnswer = false;
          isInExplanation = true;
          const content = line.replace(/【解析】/, '').trim();
          if (content) {
            explanationLines.push(content);
          }
          return;
        }

        // 解析解析内容
        if (isInExplanation) {
          explanationLines.push(line.trim());
          return;
        }

        // 解析选项（在题干之后，答案之前）
        if (question.stem && !isInExplanation && !isInReferenceAnswer && !question.answer) {
          // 清理Markdown格式
          let cleanedLine = line.replace(/\*\*/g, '').trim();

          // 如果这行包含答案标记，不应该作为选项或续行
          if (cleanedLine.includes('【答案】') || cleanedLine.includes('【参考答案】') || cleanedLine.includes('【解析】')) {
            return;
          }

          // 检查是否是选项行（以 A-D 开头，后跟点或顿号）
          const optionMatch = cleanedLine.match(/^([A-D])[.、]\s*(.+)$/);
          if (optionMatch) {
            isInOptions = true;
            const optionLetter = optionMatch[1].trim();
            const optionContent = optionMatch[2].trim();
            question.options.push({
              letter: optionLetter,
              content: optionContent
            });
            console.log(`  → 识别到选项: ${optionLetter}. ${optionContent.substring(0, 20)}...`);
            return;
          }

          // 如果已经在选项区域，检查是否继续选项的多行内容
          if (isInOptions) {
            console.log(`  → 选项续行: ${cleanedLine.substring(0, 20)}...`);
            // 只有当这行不以特殊标记开头时，才作为续行
            if (!cleanedLine.match(/^([A-D])[.、]/) &&
                !cleanedLine.startsWith('【答案】') &&
                !cleanedLine.startsWith('【参考答案】') &&
                !cleanedLine.startsWith('【解析】')) {
              const lastOption = question.options[question.options.length - 1];
              if (lastOption) {
                lastOption.content += ' ' + cleanedLine;
                return;
              }
            } else {
              // 遇到新的选项或其他标记，结束续行
              isInOptions = false;
            }
          }
        }
      });

      // 组合参考答案
      if (refAnswerLines.length > 0) {
        question.referenceAnswer = refAnswerLines.join('\n');
      }

      // 组合解析
      if (explanationLines.length > 0) {
        question.explanation = explanationLines.join('\n');
      }

      // 调试：打印解析结果
      console.log(`题目 ${question.id} 解析结果:`, {
        type: question.type,
        hasStem: !!question.stem,
        hasAnswer: !!question.answer,
        optionsCount: question.options.length,
        options: question.options.map((o: any) => `${o.letter}: ${o.content.substring(0, 20)}...`),
        hasReferenceAnswer: !!question.referenceAnswer,
        hasExplanation: !!question.explanation
      });

      return question;
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* 左侧：复习任务 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            复习任务
          </CardTitle>
          <CardDescription>完成每日复习任务，巩固所学知识</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 进度条 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">完成进度</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {completedTasks.size} / {REVIEW_TASKS.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <Separator />

          {/* 任务列表 */}
          <ScrollArea className="h-[400px]">
            <div className="space-y-3 pr-4">
              {REVIEW_TASKS.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                    completedTasks.has(task.id)
                      ? 'bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900'
                      : 'bg-gray-50 dark:bg-gray-800'
                  }`}
                >
                  <Checkbox
                    id={task.id}
                    checked={completedTasks.has(task.id)}
                    onCheckedChange={() => toggleTask(task.id)}
                  />
                  <Label
                    htmlFor={task.id}
                    className={`flex-1 cursor-pointer text-sm ${
                      completedTasks.has(task.id) ? 'line-through text-gray-400' : ''
                    }`}
                  >
                    {task.text}
                  </Label>
                  {completedTasks.has(task.id) && (
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>

          {progress === 100 && (
            <div className="p-4 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-900">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <Award className="h-5 w-5" />
                <span className="font-semibold">恭喜！今日任务全部完成</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 中间：阅读理解题 */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            阅读理解题
          </CardTitle>
          <CardDescription>根据课文自动生成阅读理解题，检验学习效果</CardDescription>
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
            <div className="flex gap-2">
              <Button
                onClick={generateComprehensionQuestions}
                disabled={isGeneratingQuestions}
                className="flex-1"
              >
                {isGeneratingQuestions ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    正在生成题目...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    生成阅读理解题
                  </>
                )}
              </Button>
              {comprehensionQuestions && (
                <>
                  <Button
                    variant="outline"
                    onClick={toggleShowAllAnswers}
                  >
                    {showAllAnswers ? (
                      <>
                        <EyeOff className="mr-2 h-4 w-4" />
                        隐藏答案
                      </>
                    ) : (
                      <>
                        <Eye className="mr-2 h-4 w-4" />
                        显示答案
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={downloadQuestions}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    下载
                  </Button>
                </>
              )}
            </div>
          )}

          {/* 阅读理解题内容 */}
          <ScrollArea className="h-[500px] rounded-md border p-4">
            {isGeneratingQuestions && !comprehensionQuestions ? (
              <div className="flex items-center justify-center h-full text-gray-400">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                正在生成阅读理解题...
              </div>
            ) : comprehensionQuestions ? (
              <div className="space-y-6">
                {(() => {
                  const questions = parseQuestions(comprehensionQuestions);

                  return questions.map((q, index) => {
                    const isHidden = showAllAnswers ? false : !showAnswers[index];

                    return (
                      <div key={q.id} className="p-4 rounded-lg border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                        {/* 题目标题 */}
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base font-semibold">第 {q.id} 题</h3>
                            <Badge variant="outline">{q.type}</Badge>
                            <Badge variant="secondary">{q.abilityLevel}</Badge>
                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400">
                              {q.points}分
                            </Badge>
                          </div>
                        </div>

                        {/* 题干 */}
                        <div className="mb-3 pl-2 border-l-4 border-blue-500">
                          <p className="text-sm">{q.stem}</p>
                        </div>

                        {/* 选择题选项 */}
                        {q.type === '选择题' && q.options.length > 0 && (
                          <div className="ml-6 space-y-2 mb-3">
                            {q.options.map((opt: any) => (
                              <div
                                key={opt.letter}
                                className={`p-2 rounded border text-sm ${
                                  q.answer === opt.letter && !isHidden
                                    ? 'bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-700'
                                    : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                }`}
                              >
                                <span className="font-medium">{opt.letter}.</span> {opt.content}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* 答案区域 */}
                        <div className="mt-3 space-y-2">
                          {/* 选择题答案 */}
                          {q.type === '选择题' && q.answer && (
                            <div className={`p-3 rounded-lg border ${
                              isHidden
                                ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                : 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900'
                            }`}>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-green-700 dark:text-green-400 text-sm">答案：</span>
                                {isHidden ? (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleShowAnswer(index)}
                                    className="h-6 px-2 text-xs"
                                  >
                                    <HelpCircle className="h-3 w-3 mr-1" />
                                    查看答案
                                  </Button>
                                ) : (
                                  <span className="font-semibold text-green-800 dark:text-green-300 text-base">{q.answer}</span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* 简答题参考答案 */}
                          {q.type === '简答题' && q.referenceAnswer && (
                            <div className={`p-3 rounded-lg border ${
                              isHidden
                                ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                : 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900'
                            }`}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium text-green-700 dark:text-green-400 text-sm">参考答案：</span>
                                {isHidden && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleShowAnswer(index)}
                                    className="h-6 px-2 text-xs"
                                  >
                                    <HelpCircle className="h-3 w-3 mr-1" />
                                    查看答案
                                  </Button>
                                )}
                              </div>
                              {!isHidden && (
                                <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                  {q.referenceAnswer}
                                </div>
                              )}
                            </div>
                          )}

                          {/* 解析 */}
                          {!isHidden && q.explanation && (
                            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
                              <div className="flex items-start gap-2">
                                <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                  <span className="font-medium text-blue-700 dark:text-blue-400 text-sm">解析：</span>
                                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 whitespace-pre-wrap">
                                    {q.explanation}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            ) : selectedLesson ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <FileText className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">选择课文后，点击"生成阅读理解题"开始练习</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <HelpCircle className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">请先选择课文</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* 右侧：错题本 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            错题本
          </CardTitle>
          <CardDescription>记录错题，及时复习巩固</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!selectedLesson && (
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-900">
              <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <HelpCircle className="h-4 w-4" />
                <span className="text-sm">请先选择课文才能添加错题</span>
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Input
              placeholder="题目..."
              value={newMistake.question}
              onChange={(e) => setNewMistake({ ...newMistake, question: e.target.value })}
              disabled={!selectedLesson}
            />
            <Textarea
              placeholder="正确答案..."
              value={newMistake.answer}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewMistake({ ...newMistake, answer: e.target.value })}
              rows={2}
              disabled={!selectedLesson}
            />
            <Select value={newMistake.type} onValueChange={setSelectedType} disabled={!selectedLesson}>
              <SelectTrigger>
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {ERROR_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={addMistake} className="w-full" disabled={!newMistake.question.trim() || !newMistake.answer.trim() || !newMistake.type || !selectedLesson}>
              {selectedLesson ? '添加错题' : '请先选择课文'}
            </Button>
          </div>

          <Separator />

          <ScrollArea className="h-[350px]">
            <div className="space-y-3 pr-4">
              {isLoadingMistakes ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                  <Loader2 className="h-6 w-6 animate-spin mb-2" />
                  <p className="text-sm">加载中...</p>
                </div>
              ) : mistakes.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  暂无错题记录
                </div>
              ) : (
                mistakes.map((mistake: any) => (
                  <div
                    key={mistake.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      mistake.reviewed
                        ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900'
                        : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge className={mistake.color}>{mistake.type}</Badge>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleReviewed(mistake.id)}
                          className="h-6 w-6 p-0"
                          title={mistake.reviewed ? '标记为未复习' : '标记为已复习'}
                        >
                          {mistake.reviewed ? (
                            <CircleCheck className="h-3 w-3 text-green-600" />
                          ) : (
                            <CircleX className="h-3 w-3 text-red-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMistake(mistake.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm font-medium mb-1">{mistake.question}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      <span className="font-medium">答案：</span>
                      {mistake.answer}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="h-3 w-3" />
                      {mistake.date}
                    </div>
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

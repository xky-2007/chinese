'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, Book, FileText, HelpCircle, Check } from 'lucide-react';

// 课文数据
const LESSONS = [
  { id: 1, title: '沁园春·长沙', author: '毛泽东', category: '诗词' },
  { id: 2, title: '再别康桥', author: '徐志摩', category: '诗词' },
  { id: 3, title: '背影', author: '朱自清', category: '散文' },
  { id: 4, title: '荷塘月色', author: '朱自清', category: '散文' },
  { id: 5, title: '论语', author: '孔子', category: '古文' },
  { id: 6, title: '离骚', author: '屈原', category: '古文' },
];

export default function BeforeClassModule() {
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewList, setPreviewList] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  // 预习清单模板
  const generatePreviewList = (lesson: any) => [
    { id: '1', text: '朗读课文，感受语言之美', completed: false },
    { id: '2', text: `了解作者${lesson.author}的生平及创作背景`, completed: false },
    { id: '3', text: '标注生字词，理解字词含义', completed: false },
    { id: '4', text: '概括文章主要内容和主旨', completed: false },
    { id: '5', text: '记录自己的疑问和思考', completed: false },
  ];

  const handleSelectLesson = (lessonId: string) => {
    const lesson = LESSONS.find(l => l.id === parseInt(lessonId));
    if (lesson) {
      setSelectedLesson(lesson);
      setPreviewList(generatePreviewList(lesson));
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

  const addQuestion = () => {
    if (newQuestion.trim()) {
      setQuestions([...questions, { id: Date.now(), text: newQuestion, time: new Date().toLocaleString() }]);
      setNewQuestion('');
    }
  };

  const deleteQuestion = (id: number) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const filteredLessons = LESSONS.filter(lesson =>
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
            <CardTitle className="flex items-center gap-2">
              <Book className="h-5 w-5" />
              选择课文
            </CardTitle>
            <CardDescription>选择要预习的课文，系统将自动生成预习清单</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="搜索课文或作者..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select onValueChange={handleSelectLesson}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="选择课文" />
                </SelectTrigger>
                <SelectContent>
                  {filteredLessons.map((lesson) => (
                    <SelectItem key={lesson.id} value={lesson.id.toString()}>
                      {lesson.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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

        {/* 预习清单 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              预习清单
            </CardTitle>
            <CardDescription>按步骤完成预习任务</CardDescription>
          </CardHeader>
          <CardContent>
            {previewList.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>请先选择课文以生成预习清单</p>
              </div>
            ) : (
              <div className="space-y-3">
                {previewList.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                      completedTasks.has(task.id)
                        ? 'bg-green-50 dark:bg-green-950/30'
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
                      className={`flex-1 cursor-pointer ${
                        completedTasks.has(task.id) ? 'line-through text-gray-400' : ''
                      }`}
                    >
                      {task.text}
                    </Label>
                    {completedTasks.has(task.id) && (
                      <Check className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 右侧：生字词查询与疑问提交 */}
      <div className="space-y-6">
        {/* 生字词查询 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              生字词查询
            </CardTitle>
            <CardDescription>快速查找生字词的释义</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input placeholder="输入生字或词语..." />
              <Button>查询</Button>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm">
              <p className="text-gray-400 text-center">查询结果将显示在这里</p>
            </div>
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

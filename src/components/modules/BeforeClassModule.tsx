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
import { Search, Plus, Book, FileText, HelpCircle, Check, Trash2, Save } from 'lucide-react';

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

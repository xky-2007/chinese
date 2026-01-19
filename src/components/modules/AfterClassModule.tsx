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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Progress,
} from '@/components/ui/progress';
import {
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Trash2,
  Plus,
  Upload,
  AlertCircle,
  Award,
  Calendar,
  TrendingUp,
} from 'lucide-react';

// 复习任务
const REVIEW_TASKS = [
  { id: '1', text: '整理课堂笔记', completed: false },
  { id: '2', text: '复习重点标记内容', completed: false },
  { id: '3', text: '完成课后习题', completed: false },
  { id: '4', text: '背诵重点段落', completed: false },
  { id: '5', text: '预习下一课内容', completed: false },
];

// 拓展资料 - 使用真实的教育资源链接
const EXTENDED_RESOURCES = [
  {
    id: '1',
    title: '高中语文课本经典篇目赏析',
    type: '文章',
    url: 'https://www.pep.com.cn/gzyw/'
  },
  {
    id: '2',
    title: '央视《百家讲坛》名师讲堂',
    type: '视频',
    url: 'https://tv.cctv.com/lm/bjjt/'
  },
  {
    id: '3',
    title: '中国古典文学名著选读',
    type: '文章',
    url: 'https://www.guoxue.com/'
  },
  {
    id: '4',
    title: '有声书·经典诗词朗诵',
    type: '音频',
    url: 'https://www.ximalaya.com/youshengshu/xiandaiwenxue/'
  },
  {
    id: '5',
    title: '教育部推荐中学生必读书目',
    type: '书单',
    url: 'http://www.moe.gov.cn/'
  },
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
  const [customResources, setCustomResources] = useState<any[]>([]);
  const [showAddResource, setShowAddResource] = useState(false);
  const [newResource, setNewResource] = useState({ title: '', type: '', url: '' });

  const resourceTypes = ['文章', '视频', '音频', '书单', '其他'];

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

  const addMistake = () => {
    if (newMistake.question.trim() && newMistake.answer.trim() && newMistake.type) {
      const type = ERROR_TYPES.find(t => t.id === newMistake.type);
      setMistakes([
        ...mistakes,
        {
          id: Date.now(),
          question: newMistake.question,
          answer: newMistake.answer,
          type: type?.name,
          color: type?.color,
          date: new Date().toLocaleDateString(),
          reviewed: false,
        },
      ]);
      setNewMistake({ question: '', answer: '', type: '' });
    }
  };

  const deleteMistake = (id: number) => {
    setMistakes(mistakes.filter(m => m.id !== id));
  };

  const toggleReviewed = (id: number) => {
    setMistakes(
      mistakes.map(m => (m.id === id ? { ...m, reviewed: !m.reviewed } : m))
    );
  };

  const addCustomResource = () => {
    if (newResource.title.trim() && newResource.type && newResource.url.trim()) {
      setCustomResources([
        ...customResources,
        {
          id: Date.now(),
          title: newResource.title,
          type: newResource.type,
          url: newResource.url,
        },
      ]);
      setNewResource({ title: '', type: '', url: '' });
      setShowAddResource(false);
    }
  };

  const deleteCustomResource = (id: number) => {
    setCustomResources(customResources.filter(r => r.id !== id));
  };

  const allResources = [...EXTENDED_RESOURCES, ...customResources];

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

      {/* 中间：拓展资料 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              拓展资料
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddResource(!showAddResource)}
              className="h-8 px-2"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </CardTitle>
          <CardDescription>推荐相关学习资源，拓展知识面</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* 添加自定义资料 */}
          {showAddResource && (
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-3">
              <Input
                placeholder="资料标题..."
                value={newResource.title}
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
              />
              <Select
                value={newResource.type}
                onValueChange={(value) => setNewResource({ ...newResource, type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="资料链接 (https://...)"
                value={newResource.url}
                onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
              />
              <div className="flex gap-2">
                <Button onClick={addCustomResource} className="flex-1">
                  添加资料
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddResource(false);
                    setNewResource({ title: '', type: '', url: '' });
                  }}
                >
                  取消
                </Button>
              </div>
            </div>
          )}

          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-4">
              {allResources.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>暂无拓展资料</p>
                  <p className="text-xs mt-2">点击右上角 + 添加资料</p>
                </div>
              ) : (
                allResources.map((resource) => (
                  <a
                    key={resource.id}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-4 rounded-lg border bg-white dark:bg-gray-800 hover:shadow-md transition-shadow group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                          {resource.title}
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {resource.type}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 mt-1" />
                        {customResources.find((r) => r.id === resource.id) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              deleteCustomResource(resource.id);
                            }}
                            className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* 右侧：错题整理 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            错题整理
          </CardTitle>
          <CardDescription>记录并管理错题，针对性复习</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 添加错题 */}
          <div className="space-y-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
            <Textarea
              placeholder="题目内容..."
              value={newMistake.question}
              onChange={(e) =>
                setNewMistake({ ...newMistake, question: e.target.value })
              }
              rows={2}
              className="text-sm"
            />
            <Textarea
              placeholder="错误原因 / 正确答案..."
              value={newMistake.answer}
              onChange={(e) =>
                setNewMistake({ ...newMistake, answer: e.target.value })
              }
              rows={2}
              className="text-sm"
            />
            <Select
              value={newMistake.type}
              onValueChange={(value) =>
                setNewMistake({ ...newMistake, type: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="选择错题分类" />
              </SelectTrigger>
              <SelectContent>
                {ERROR_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={addMistake} className="w-full" disabled={!newMistake.question.trim() || !newMistake.answer.trim() || !newMistake.type}>
              <Plus className="h-4 w-4 mr-2" />
              添加错题
            </Button>
          </div>

          <Separator />

          {/* 错题列表 */}
          <ScrollArea className="h-[300px]">
            <div className="space-y-3 pr-4">
              {mistakes.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">暂无错题记录</p>
                </div>
              ) : (
                mistakes.map((mistake) => (
                  <div
                    key={mistake.id}
                    className={`p-3 rounded-lg border ${
                      mistake.reviewed
                        ? 'bg-gray-50 dark:bg-gray-800 opacity-60'
                        : 'bg-white dark:bg-gray-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge className={mistake.color}>{mistake.type}</Badge>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleReviewed(mistake.id)}
                          className={`h-6 w-6 p-0 ${
                            mistake.reviewed
                              ? 'text-green-600 hover:bg-green-50'
                              : 'text-gray-400 hover:text-green-600'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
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
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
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

          {/* 错题统计 */}
          {mistakes.length > 0 && (
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <TrendingUp className="h-4 w-4" />
                  <span className="font-medium">错题统计</span>
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  总计: {mistakes.length} | 已复习: {mistakes.filter(m => m.reviewed).length}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

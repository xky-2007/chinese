'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
  Edit3,
  Star,
  MessageSquare,
  Send,
  Trash2,
  Bold,
  Italic,
  Underline,
  Highlighter,
  Tag,
  Clock,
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
  const [notes, setNotes] = useState('');
  const [markedTexts, setMarkedTexts] = useState<any[]>([]);
  const [qaList, setQAList] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [highlightText, setHighlightText] = useState('');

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
      {/* 左侧：笔记编辑区 */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Edit3 className="h-5 w-5" />
              课堂笔记
            </CardTitle>
            <CardDescription>记录课堂重点内容</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 文本格式工具栏 */}
            <div className="flex gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Bold className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Italic className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Underline className="h-4 w-4" />
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Highlighter className="h-4 w-4" />
              </Button>
            </div>

            <Textarea
              placeholder="在此输入课堂笔记..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={12}
              className="min-h-[300px]"
            />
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

            <ScrollArea className="h-[300px] rounded-md border p-4">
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
                      <p className="text-sm mb-2">{item.text}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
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

      {/* 右侧：实时互动问答区 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            互动问答
          </CardTitle>
          <CardDescription>课堂实时提问与讨论</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 提问区 */}
          <div className="flex gap-2">
            <Input
              placeholder="提出你的问题..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && submitQuestion()}
            />
            <Button onClick={submitQuestion}>
              <Send className="h-4 w-4 mr-2" />
              提问
            </Button>
          </div>

          <Separator />

          {/* 问答列表 */}
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {qaList.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>暂无提问，开始提问吧！</p>
                </div>
              ) : (
                qaList.map((qa) => (
                  <div key={qa.id} className="space-y-3">
                    {/* 问题 */}
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <Badge variant="secondary">问题</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteQA(qa.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm mb-2">{qa.question}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="h-3 w-3" />
                        {qa.time}
                      </div>
                    </div>

                    {/* 回复列表 */}
                    <div className="ml-4 space-y-2">
                      {qa.answers.length === 0 ? (
                        <div className="text-sm text-gray-400 py-2">暂无回复</div>
                      ) : (
                        qa.answers.map((answer: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border"
                          >
                            <div className="flex items-center gap-1 mb-1">
                              <Badge variant="outline" className="text-xs">回复</Badge>
                            </div>
                            <p className="text-sm">{answer.text}</p>
                            <div className="text-xs text-gray-400 mt-1">{answer.time}</div>
                          </div>
                        ))
                      )}

                      {/* 快速回复输入 */}
                      <div className="flex gap-2">
                        <Input
                          placeholder="回复这个问题..."
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && (e.target as HTMLInputElement).value) {
                              addAnswer(qa.id, (e.target as HTMLInputElement).value);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          onClick={() => {
                            const input = document.querySelector(
                              `input[placeholder="回复这个问题..."]`
                            ) as HTMLInputElement;
                            if (input?.value) {
                              addAnswer(qa.id, input.value);
                              input.value = '';
                            }
                          }}
                        >
                          回复
                        </Button>
                      </div>
                    </div>

                    <Separator />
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

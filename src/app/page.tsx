'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { BookOpen, MessageSquare, CheckCircle2, Settings } from 'lucide-react';
import BeforeClassModule from '@/components/modules/BeforeClassModule';
import InClassModule from '@/components/modules/InClassModule';
import AfterClassModule from '@/components/modules/AfterClassModule';

export default function Home() {
  const [activeTab, setActiveTab] = useState('before');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* 头部 */}
      <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">高中语文学习助手</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">课前 · 课中 · 课后全流程辅助</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <a href="/diagnostics" className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">系统诊断</span>
              </a>
            </Button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-6 bg-white shadow-lg dark:bg-gray-800">
            <TabsTrigger value="before" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              课前预习
            </TabsTrigger>
            <TabsTrigger value="in-class" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              课中学习
            </TabsTrigger>
            <TabsTrigger value="after" className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              课后巩固
            </TabsTrigger>
          </TabsList>

          <TabsContent value="before" className="mt-0">
            <BeforeClassModule />
          </TabsContent>

          <TabsContent value="in-class" className="mt-0">
            <InClassModule />
          </TabsContent>

          <TabsContent value="after" className="mt-0">
            <AfterClassModule />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

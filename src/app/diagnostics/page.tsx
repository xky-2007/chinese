'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Terminal,
  BookOpen,
  Info,
  ExternalLink,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';

type ConfigStatus = {
  success: boolean;
  data?: {
    环境变量: Record<string, string>;
    SDK配置: {
      初始化状态: string;
      配置信息: string;
    };
    说明: string[];
  };
  error?: string;
};

type TestStatus = {
  success: boolean;
  message?: string;
  response?: string;
  diagnostics?: {
    环境变量: Record<string, string>;
    状态: string;
    错误信息?: string;
    错误类型?: string;
    解决建议?: string[];
  };
};

export default function DiagnosticsPage() {
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null);
  const [testStatus, setTestStatus] = useState<TestStatus | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);
  const [copied, setCopied] = useState(false);

  // 检查配置
  const checkConfig = async () => {
    setLoadingConfig(true);
    try {
      const response = await fetch('/api/ai-config-check');
      const data = await response.json();
      setConfigStatus(data);
    } catch (error) {
      setConfigStatus({
        success: false,
        error: error instanceof Error ? error.message : '检查配置失败',
      });
    } finally {
      setLoadingConfig(false);
    }
  };

  // 测试API
  const testAPI = async () => {
    setLoadingTest(true);
    try {
      const response = await fetch('/api/test-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await response.json();
      setTestStatus(data);
    } catch (error) {
      setTestStatus({
        success: false,
        diagnostics: {
          环境变量: {},
          状态: '测试失败',
          错误信息: error instanceof Error ? error.message : '测试API失败',
          错误类型: 'NetworkError',
        },
      });
    } finally {
      setLoadingTest(false);
    }
  };

  // 页面加载时自动检查
  useEffect(() => {
    checkConfig();
    testAPI();
  }, []);

  // 复制错误信息
  const copyErrorInfo = () => {
    const info = `
=== AI 诊断信息 ===

配置检查结果:
${JSON.stringify(configStatus, null, 2)}

API 测试结果:
${JSON.stringify(testStatus, null, 2)}

请将此信息发送给技术支持。
    `.trim();

    navigator.clipboard.writeText(info);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const overallStatus = configStatus?.success && testStatus?.success ? 'success' : 'error';

  return (
    <div className="container mx-auto py-8 space-y-6 max-w-6xl">
      {/* 页面标题 */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Terminal className="h-8 w-8" />
          AI 功能诊断
        </h1>
        <p className="text-muted-foreground">
          检查 AI 功能的配置状态和可用性
        </p>
      </div>

      {/* 整体状态 */}
      <Alert className={overallStatus === 'success' ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-red-500 bg-red-50 dark:bg-red-950'}>
        {overallStatus === 'success' ? (
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
        ) : (
          <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
        )}
        <AlertDescription>
          {overallStatus === 'success' ? (
            <span className="text-green-700 dark:text-green-300 font-medium">
              AI 功能正常工作！您可以正常使用所有 AI 功能。
            </span>
          ) : (
            <span className="text-red-700 dark:text-red-300 font-medium">
              检测到问题！AI 功能可能无法正常使用。请查看下方详细信息。
            </span>
          )}
        </AlertDescription>
      </Alert>

      {/* 操作按钮 */}
      <div className="flex gap-4">
        <Button onClick={checkConfig} disabled={loadingConfig} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loadingConfig ? 'animate-spin' : ''}`} />
          检查配置
        </Button>
        <Button onClick={testAPI} disabled={loadingTest} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loadingTest ? 'animate-spin' : ''}`} />
          测试 API
        </Button>
        {!overallStatus === 'success' && (
          <Button onClick={copyErrorInfo} variant="outline">
            {copied ? (
              <Check className="h-4 w-4 mr-2" />
            ) : (
              <Copy className="h-4 w-4 mr-2" />
            )}
            {copied ? '已复制' : '复制错误信息'}
          </Button>
        )}
      </div>

      {/* 配置检查结果 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            配置检查结果
          </CardTitle>
          <CardDescription>
            检查 SDK 配置和环境变量设置
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingConfig ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
              检查中...
            </div>
          ) : configStatus ? (
            <div className="space-y-4">
              {/* 状态标识 */}
              <div className="flex items-center gap-2">
                {configStatus.success ? (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    配置正常
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <XCircle className="h-3 w-3 mr-1" />
                    配置异常
                  </Badge>
                )}
              </div>

              {/* 环境变量 */}
              {configStatus.data?.环境变量 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">环境变量</h3>
                  <div className="rounded-md border bg-muted/50 p-4 font-mono text-sm space-y-1">
                    {Object.entries(configStatus.data.环境变量).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground">{key}</span>
                        <span className={value.includes('未设置') ? 'text-red-500' : 'text-green-600'}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SDK 配置 */}
              {configStatus.data?.SDK配置 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">SDK 配置</h3>
                  <div className="rounded-md border bg-muted/50 p-4 text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">初始化状态</span>
                      <span className="text-green-600">{configStatus.data.SDK配置.初始化状态}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      {configStatus.data.SDK配置.配置信息}
                    </div>
                  </div>
                </div>
              )}

              {/* 说明 */}
              {configStatus.data?.说明 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">说明</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {configStatus.data.说明.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 错误信息 */}
              {configStatus.error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{configStatus.error}</AlertDescription>
                </Alert>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              点击"检查配置"按钮开始检查
            </div>
          )}
        </CardContent>
      </Card>

      {/* API 测试结果 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            API 测试结果
          </CardTitle>
          <CardDescription>
            测试 AI API 是否能正常调用
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingTest ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
              测试中...
            </div>
          ) : testStatus ? (
            <div className="space-y-4">
              {/* 状态标识 */}
              <div className="flex items-center gap-2">
                {testStatus.success ? (
                  <Badge className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    API 正常
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <XCircle className="h-3 w-3 mr-1" />
                    API 异常
                  </Badge>
                )}
              </div>

              {/* 成功响应 */}
              {testStatus.success && testStatus.response && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">测试响应</h3>
                  <div className="rounded-md border bg-muted/50 p-4 font-mono text-sm">
                    {testStatus.response}
                  </div>
                </div>
              )}

              {/* 错误诊断 */}
              {testStatus.diagnostics && (
                <div className="space-y-3">
                  {testStatus.diagnostics.环境变量 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">环境变量状态</h3>
                      <div className="rounded-md border bg-muted/50 p-4 font-mono text-sm space-y-1">
                        {Object.entries(testStatus.diagnostics.环境变量).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-muted-foreground">{key}</span>
                            <span className={value.includes('未设置') ? 'text-red-500' : 'text-green-600'}>
                              {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {testStatus.diagnostics.错误信息 && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="space-y-2">
                        <div>
                          <strong>错误类型：</strong> {testStatus.diagnostics.错误类型}
                        </div>
                        <div>
                          <strong>错误信息：</strong> {testStatus.diagnostics.错误信息}
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}

                  {testStatus.diagnostics.解决建议 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">解决建议</h3>
                      <ul className="list-decimal list-inside space-y-1 text-sm">
                        {testStatus.diagnostics.解决建议.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              点击"测试 API"按钮开始测试
            </div>
          )}
        </CardContent>
      </Card>

      {/* 使用指南 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            使用指南
          </CardTitle>
          <CardDescription>
            如何正确使用 AI 功能
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div className="space-y-1">
                <h3 className="font-medium">添加课文</h3>
                <p className="text-sm text-muted-foreground">
                  在"课前预习"模块添加课文信息（标题、作者、内容）
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div className="space-y-1">
                <h3 className="font-medium">选择课文</h3>
                <p className="text-sm text-muted-foreground">
                  在"课中互动"或"课后巩固"模块选择已添加的课文
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div className="space-y-1">
                <h3 className="font-medium">使用 AI 功能</h3>
                <p className="text-sm text-muted-foreground">
                  点击相应的按钮（如"生成作者创作背景"、"生成人物分析"等）使用 AI 功能
                </p>
              </div>
            </div>

            <Separator />

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="space-y-2">
                <div className="font-medium">重要提示</div>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>首次使用时需要添加课文数据</li>
                  <li>AI 功能需要选择课文后才能使用</li>
                  <li>生成内容会以流式形式逐步显示</li>
                  <li>如果遇到错误，请检查网络连接和系统配置</li>
                </ul>
              </AlertDescription>
            </Alert>

            <Button variant="link" asChild className="p-0 h-auto">
              <a
                href="/"
                className="flex items-center gap-1 text-sm text-primary"
              >
                返回主页
                <ChevronRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 部署配置指南 */}
      {overallStatus !== 'success' && (
        <Card className="border-blue-200 dark:border-blue-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <ExternalLink className="h-5 w-5" />
              部署配置指南
            </CardTitle>
            <CardDescription>
              如果部署后无法使用，请参考以下配置步骤
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium text-sm">步骤 1：获取 API Key</h3>
              <p className="text-sm text-muted-foreground">
                联系技术支持或访问 Coze 平台获取您的 API Key
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm">步骤 2：配置环境变量</h3>
              <div className="rounded-md border bg-muted/50 p-4 font-mono text-sm">
                <div>COZE_API_KEY=your_api_key_here</div>
                <div className="text-xs text-muted-foreground mt-1">
                  # 可选：配置 API 基础 URL<br />
                  COZE_API_BASE_URL=https://api.coze.com
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm">步骤 3：重启服务</h3>
              <p className="text-sm text-muted-foreground">
                配置环境变量后，需要重启应用服务才能生效
              </p>
            </div>

            <Separator />

            <Button variant="link" asChild className="p-0 h-auto">
              <a
                href="/docs/ai-deployment-guide"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary"
              >
                查看详细部署文档
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

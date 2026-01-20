/**
 * 配置存储管理
 *
 * 用于统一管理 API 配置，支持多种配置来源：
 * 1. 环境变量（优先级最高）
 * 2. 文件配置（持久化存储，通过网页界面设置）
 * 3. 默认配置（SDK 内置）
 */

import { Config } from 'coze-coding-dev-sdk';
import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';

type ConfigSource = 'env' | 'file' | 'default';

interface ConfigValue {
  value: string;
  source: ConfigSource;
}

// 配置文件路径
const CONFIG_DIR = '/tmp/ai-config';
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

// 内存配置存储（服务端）
let memoryConfig: {
  apiKey?: string;
  apiBaseUrl?: string;
} = {};

/**
 * 确保配置目录存在
 */
function ensureConfigDir(): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

/**
 * 从文件加载配置
 */
function loadConfigFromFile(): void {
  try {
    ensureConfigDir();

    if (existsSync(CONFIG_FILE)) {
      const data = readFileSync(CONFIG_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      memoryConfig = {
        apiKey: parsed.apiKey,
        apiBaseUrl: parsed.apiBaseUrl,
      };
      console.log('[Config] 配置已从文件加载');
    }
  } catch (error) {
    console.error('[Config] 加载文件配置失败:', error);
    memoryConfig = {};
  }
}

/**
 * 保存配置到文件
 */
function saveConfigToFile(): void {
  try {
    ensureConfigDir();
    writeFileSync(CONFIG_FILE, JSON.stringify(memoryConfig, null, 2), 'utf-8');
    console.log('[Config] 配置已保存到文件');
  } catch (error) {
    console.error('[Config] 保存文件配置失败:', error);
  }
}

// 初始化时加载配置
loadConfigFromFile();

/**
 * 获取 API Key
 */
export function getApiKey(): ConfigValue {
  // 优先级 1: 环境变量
  if (process.env.COZE_API_KEY) {
    return {
      value: process.env.COZE_API_KEY,
      source: 'env',
    };
  }

  // 优先级 2: 文件配置
  if (memoryConfig.apiKey) {
    return {
      value: memoryConfig.apiKey,
      source: 'file',
    };
  }

  // 优先级 3: 默认配置（SDK 内置）
  // 返回空值，让 SDK 使用默认配置
  return {
    value: '',
    source: 'default',
  };
}

/**
 * 获取 API Base URL
 */
export function getApiBaseUrl(): ConfigValue {
  // 优先级 1: 环境变量
  if (process.env.COZE_API_BASE_URL) {
    return {
      value: process.env.COZE_API_BASE_URL,
      source: 'env',
    };
  }

  // 优先级 2: 文件配置
  if (memoryConfig.apiBaseUrl) {
    return {
      value: memoryConfig.apiBaseUrl,
      source: 'file',
    };
  }

  // 优先级 3: 默认配置
  return {
    value: 'https://api.coze.com',
    source: 'default',
  };
}

/**
 * 创建 SDK Config 对象
 *
 * 策略：
 * 1. 如果有环境变量 API Key，SDK 会自动加载
 * 2. 如果有文件配置的 API Key，需要手动传递
 * 3. Base URL 如果有设置，需要传递
 */
export function createConfig(): Config {
  const apiKey = getApiKey();
  const baseUrl = getConfigBaseUrl();

  // 构建配置选项
  const configOptions: any = {};

  // 如果有文件配置的 API Key，需要传递给 SDK
  if (apiKey.source === 'file' && apiKey.value) {
    configOptions.apiKey = apiKey.value;
    console.log('[Config] 使用文件配置的 API Key');
  } else {
    console.log('[Config] 使用环境变量或 SDK 默认配置');
  }

  // 如果设置了 baseUrl，需要传递
  if (baseUrl) {
    configOptions.baseUrl = baseUrl;
  }

  return new Config(configOptions);
}

/**
 * 获取用于 Config 对象的 baseUrl（SDK 使用的小写）
 */
export function getConfigBaseUrl(): string | undefined {
  const config = getApiBaseUrl();
  return config.value || undefined;
}

/**
 * 设置配置（通过网页界面，持久化到文件）
 */
export function setMemoryConfig(config: {
  apiKey?: string;
  apiBaseUrl?: string;
}): void {
  if (config.apiKey !== undefined) {
    memoryConfig.apiKey = config.apiKey;
  }
  if (config.apiBaseUrl !== undefined) {
    memoryConfig.apiBaseUrl = config.apiBaseUrl;
  }

  // 保存到文件
  saveConfigToFile();
}

/**
 * 清除配置（包括文件）
 */
export function clearMemoryConfig(): void {
  memoryConfig = {};

  // 删除配置文件
  try {
    if (existsSync(CONFIG_FILE)) {
      unlinkSync(CONFIG_FILE);
      console.log('[Config] 配置文件已删除');
    }
  } catch (error) {
    console.error('[Config] 删除配置文件失败:', error);
  }
}

/**
 * 获取当前配置状态（用于诊断）
 */
export function getConfigStatus(): {
  apiKey: {
    hasValue: boolean;
    source: ConfigSource;
    maskedValue?: string;
  };
  apiBaseUrl: {
    hasValue: boolean;
    source: ConfigSource;
    value?: string;
  };
} {
  const apiKey = getApiKey();
  const apiBaseUrl = getApiBaseUrl();

  return {
    apiKey: {
      hasValue: !!apiKey.value,
      source: apiKey.source,
      maskedValue: apiKey.value
        ? `${apiKey.value.substring(0, 5)}***${apiKey.value.substring(apiKey.value.length - 4)}`
        : undefined,
    },
    apiBaseUrl: {
      hasValue: !!apiBaseUrl.value,
      source: apiBaseUrl.source,
      value: apiBaseUrl.value,
    },
  };
}

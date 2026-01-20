/**
 * 配置存储管理
 *
 * 用于统一管理 API 配置，支持多种配置来源：
 * 1. 环境变量（优先级最高）
 * 2. 内存配置（通过网页界面设置）
 * 3. 默认配置（SDK 内置）
 */

import { Config } from 'coze-coding-dev-sdk';

type ConfigSource = 'env' | 'memory' | 'default';

interface ConfigValue {
  value: string;
  source: ConfigSource;
}

// 内存配置存储（服务端）
let memoryConfig: {
  apiKey?: string;
  apiBaseUrl?: string;
} = {};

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

  // 优先级 2: 内存配置
  if (memoryConfig.apiKey) {
    return {
      value: memoryConfig.apiKey,
      source: 'memory',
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

  // 优先级 2: 内存配置
  if (memoryConfig.apiBaseUrl) {
    return {
      value: memoryConfig.apiBaseUrl,
      source: 'memory',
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
 * 注意：只在 API Key 存在时才传递 apiKey 参数，
 * 避免传递空字符串或 undefined 导致 SDK 使用无效的默认 token
 */
export function createConfig(): Config {
  const apiKey = getApiKey();
  const baseUrl = getConfigBaseUrl();

  // 只在 API Key 存在时才传递 apiKey 参数
  const configOptions: any = {};
  if (apiKey.value) {
    configOptions.apiKey = apiKey.value;
  }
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
 * 设置内存配置（通过网页界面）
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
}

/**
 * 清除内存配置
 */
export function clearMemoryConfig(): void {
  memoryConfig = {};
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

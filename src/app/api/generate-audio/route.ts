import { NextRequest } from 'next/server';
import { TTSClient } from 'coze-coding-dev-sdk';
import axios from 'axios';
import { createConfig } from '@/lib/config-store';

export const runtime = 'nodejs';

interface GenerateAudioRequest {
  text: string;
  speaker?: string;
  speechRate?: number;
  loudnessRate?: number;
}

export async function POST(req: NextRequest) {
  try {
    const { text, speaker, speechRate = 0, loudnessRate = 0 }: GenerateAudioRequest = await req.json();

    // 验证输入
    if (!text) {
      return new Response(
        JSON.stringify({ error: '课文内容不能为空' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // 创建 TTS 客户端
    const config = createConfig();
    const client = new TTSClient(config);

    // 合成语音
    const response = await client.synthesize({
      uid: `user_${Date.now()}`,
      text: text,
      speaker: speaker || 'zh_female_xueayi_saturn_bigtts', // 默认使用儿童有声书音色
      audioFormat: 'mp3',
      sampleRate: 24000,
      speechRate: speechRate,
      loudnessRate: loudnessRate,
    });

    // 返回音频URL
    return new Response(
      JSON.stringify({
        success: true,
        audioUri: response.audioUri,
        audioSize: response.audioSize,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('TTS API error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: '语音合成失败，请稍后重试',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

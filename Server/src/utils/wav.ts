import fs from 'fs';
import { WaveFile } from 'wavefile';
import { SERVER_CONFIG } from '../config';

// 从文件加载 WAV 音频为浮点数数组
export function loadWavAsFloat32(filePath: string): Float32Array {
  // 读取文件为缓冲区
  const buffer = fs.readFileSync(filePath);
  // 创建 WaveFile 对象
  const wav = new WaveFile(buffer);
  // 转换采样率
  wav.toSampleRate(SERVER_CONFIG.sampleRate);

  // 获取样本数据
  const channelData = wav.getSamples(false, Float32Array);
  // 检查样本数据类型
  if (channelData instanceof Float32Array) {
    return channelData;
  }
  // 检查样本数据类型
  if (Array.isArray(channelData)) {
    return channelData[0];
  }

  // 抛出错误
  throw new Error('无法解析 WAV 音频样本');
}

// 从缓冲区加载 WAV 音频为浮点数数组
export function loadWavBufferAsFloat32(buffer: Buffer): Float32Array {
  // 创建 WaveFile 对象
  const wav = new WaveFile(buffer);
  // 转换采样率
  wav.toSampleRate(SERVER_CONFIG.sampleRate);

  // 获取样本数据
  const channelData = wav.getSamples(false, Float32Array);
  // 检查样本数据类型
  if (channelData instanceof Float32Array) {
    return channelData;
  }
  // 检查样本数据类型
  if (Array.isArray(channelData)) {
    return channelData[0];
  }
  // 抛出错误
  throw new Error('无法解析 WAV 音频样本');
}

import path from 'path';

const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');

export const SERVER_CONFIG = {
  // 端口号
  port: Number(process.env.PORT) || 3000,
  // 模型路径
  modelPath: path.join(PROJECT_ROOT, 'Models', 'pretrained_eres2netv2.onnx'),
  // 上传目录
  uploadsDir: path.join(PROJECT_ROOT, 'Server', 'uploads'),
  // MongoDB 连接字符串
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/voice_comparison',
  // 采样率
  sampleRate: 16000,
  // FBank Mel 滤波器数量
  numMelBins: 80,
  // 最大帧数
  maxFrames: 360,
  // 输出向量维度
  embeddingSize: 192,
  // 相似度阈值
  similarityThreshold: Number(process.env.SIMILARITY_THRESHOLD) || 0.80,
} as const;

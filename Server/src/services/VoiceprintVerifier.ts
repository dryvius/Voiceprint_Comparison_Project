import fs from 'fs';
import path from 'path';
import * as ort from 'onnxruntime-node';
import { SERVER_CONFIG } from '../config';
import { FBankExtractor } from './FBankExtractor';
import { loadWavAsFloat32, loadWavBufferAsFloat32 } from '../utils/wav';
import { calculateCosineSimilarity } from '../utils/similarity';

// 声纹验证器
export class VoiceprintVerifier {
  // ONNX 推理会话
  private session: ort.InferenceSession | null = null;
  // FBank 特征提取器
  private readonly fbankExtractor: FBankExtractor;
  // 输入节点名称
  private inputName = 'feature';
  // 输出节点名称
  private outputName = 'embedding';

  constructor() {
    // 初始化 FBank 特征提取器
    this.fbankExtractor = new FBankExtractor(
      SERVER_CONFIG.sampleRate,
      SERVER_CONFIG.numMelBins,
    );
  }

  async init(modelPath: string = SERVER_CONFIG.modelPath): Promise<void> {
    if (!fs.existsSync(modelPath)) {
      throw new Error(`ONNX 模型不存在: ${modelPath}`);
    }
    // 创建 ONNX 推理会话
    this.session = await ort.InferenceSession.create(modelPath, {
      executionProviders: ['cpu'],
    });

    const inputs = this.session.inputNames;
    const outputs = this.session.outputNames;

    if (inputs.length > 0) {
      this.inputName = inputs[0];
    }

    if (outputs.length > 0) {
      this.outputName = outputs[0];
    }

    console.log(`声纹 ONNX 模型加载成功: ${path.basename(modelPath)}`);
    console.log(`  输入节点: ${this.inputName}`);
    console.log(`  输出节点: ${this.outputName}`);
  }

  // 从文件获取声纹 embedding
  async getEmbeddingFromFile(wavPath: string): Promise<number[]> {
    const samples = loadWavAsFloat32(wavPath);
    return this.getEmbeddingFromSamples(samples);
  }

  // 从缓冲区获取声纹 embedding
  async getEmbeddingFromBuffer(buffer: Buffer): Promise<number[]> {
    const samples = loadWavBufferAsFloat32(buffer);
    return this.getEmbeddingFromSamples(samples);
  }

  // 从样本数据获取声纹 embedding
  async getEmbeddingFromSamples(samples: Float32Array): Promise<number[]> {
    if (!this.session) {
      throw new Error('声纹模型尚未初始化，请先调用 init()');
    }
    // 构建模型输入
    const features = this.buildModelInput(samples);
    // 创建张量输入
    const tensorInput = new ort.Tensor('float32', features, [
      1,
      SERVER_CONFIG.maxFrames,
      SERVER_CONFIG.numMelBins,
    ]);
    // 运行模型推理
    const results = await this.session.run({
      [this.inputName]: tensorInput,
    });

    const outputTensor = results[this.outputName];

    if (!outputTensor) {
      throw new Error(`模型推理失败，未找到输出节点: ${this.outputName}`);
    }

    return Array.from(outputTensor.data as Float32Array);
  }

  // 计算余弦相似度
  calculateSimilarity(vecA: number[], vecB: number[]): number {
    return calculateCosineSimilarity(vecA, vecB);
  }

  // 判断是否匹配
  isMatch(similarity: number, threshold: number = SERVER_CONFIG.similarityThreshold): boolean {
    return similarity >= threshold;
  }

  // 构建模型输入
  private buildModelInput(samples: Float32Array): Float32Array {
    // 提取特征矩阵
    const featureMatrix = this.fbankExtractor.extractAsMatrix(samples, true);
    // 获取最大帧数和 Mel 滤波器数量
    const { maxFrames, numMelBins } = SERVER_CONFIG;
    const modelInput = new Float32Array(maxFrames * numMelBins);

    const frameCount = Math.min(featureMatrix.length, maxFrames);

    for (let frameIndex = 0; frameIndex < frameCount; frameIndex += 1) {
      modelInput.set(featureMatrix[frameIndex], frameIndex * numMelBins);
    }

    return modelInput;
  }
}

import { VoiceprintEmbeddingModel } from '../models/VoiceprintEmbedding.model';
import type { VoiceprintEmbeddingRecord } from '../types/voiceprint';
import type { EmbeddingStore } from './EmbeddingStore';

// 将数据库文档转换为记录对象
function toRecord(document: {
  userId: string;
  embedding: number[];
  registeredAt: Date;
}): VoiceprintEmbeddingRecord {
  return {
    userId: document.userId,
    embedding: document.embedding,
    registeredAt: document.registeredAt.toISOString(),
  };
}

// MongoDB 声纹 embedding 存储器
export class MongoEmbeddingStore implements EmbeddingStore {
  // 保存声纹 embedding
  async save(userId: string, embedding: number[]): Promise<VoiceprintEmbeddingRecord> {
    const now = new Date();
    // 查找或创建声纹 embedding
    const document = await VoiceprintEmbeddingModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          embedding,
          updatedAt: now,
        },
        $setOnInsert: {
          registeredAt: now,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    ).exec();

    if (!document) {
      throw new Error('声纹数据保存失败');
    }

    return toRecord(document);
  }

  // 获取声纹 embedding
  async get(userId: string): Promise<VoiceprintEmbeddingRecord | null> {
    const document = await VoiceprintEmbeddingModel.findOne({ userId }).exec();
    return document ? toRecord(document) : null;
  }

  // 检查声纹 embedding 是否存在
  async has(userId: string): Promise<boolean> {
    const count = await VoiceprintEmbeddingModel.countDocuments({ userId }).exec();
    return count > 0;
  }

  // 删除声纹 embedding
  async delete(userId: string): Promise<boolean> {
    const result = await VoiceprintEmbeddingModel.deleteOne({ userId }).exec();
    return result.deletedCount > 0;
  }

  // 获取用户列表
  async listUserIds(): Promise<string[]> {
    const documents = await VoiceprintEmbeddingModel.find({}, { userId: 1 })
      .sort({ registeredAt: -1 })
      .exec();

    return documents.map((document) => document.userId);
  }
}

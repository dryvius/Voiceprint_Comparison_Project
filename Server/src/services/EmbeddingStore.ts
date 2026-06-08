import type { VoiceprintEmbeddingRecord } from '../types/voiceprint';

// 声纹 embedding 存储器
export interface EmbeddingStore {
  // 保存声纹 embedding
  save(userId: string, embedding: number[]): Promise<VoiceprintEmbeddingRecord>;
  get(userId: string): Promise<VoiceprintEmbeddingRecord | null>;
  has(userId: string): Promise<boolean>;
  delete(userId: string): Promise<boolean>;
  listUserIds(): Promise<string[]>;
}

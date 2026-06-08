import { VerificationRecordModel } from '../models/VerificationRecord.model';
import type { VerificationRecordType } from '../models/VerificationRecord.model';

interface SaveVerificationRecordInput {
  type: VerificationRecordType;
  userId?: string;
  similarity: number;
  isMatch: boolean;
  threshold: number;
}

// 验证记录存储器
export class VerificationRecordStore {
  // 保存验证记录
  async save(input: SaveVerificationRecordInput): Promise<void> {
    // 创建验证记录
    await VerificationRecordModel.create({
      type: input.type,
      userId: input.userId,
      similarity: input.similarity,
      isMatch: input.isMatch,
      threshold: input.threshold,
      createdAt: new Date(),
    });
  }
}

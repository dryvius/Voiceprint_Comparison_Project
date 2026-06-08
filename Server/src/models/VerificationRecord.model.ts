import mongoose, { type Document, Schema } from 'mongoose';

// 验证记录类型
export type VerificationRecordType = 'verify' | 'compare';

// 验证记录文档
export interface VerificationRecordDocument extends Document {
  type: VerificationRecordType;
  userId?: string;
  similarity: number;
  isMatch: boolean;
  threshold: number;
  createdAt: Date;
}

// 验证记录模式
const verificationRecordSchema = new Schema<VerificationRecordDocument>(
  {
    type: {
      type: String,
      enum: ['verify', 'compare'],
      required: true,
      index: true,
    },
    userId: {
      type: String,
      trim: true,
      index: true,
    },
    similarity: {
      type: Number,
      required: true,
    },
    isMatch: {
      type: Boolean,
      required: true,
    },
    threshold: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
  },
  {
    // 集合名称
    collection: 'verification_records',
  },
);

// 验证记录模型
export const VerificationRecordModel = mongoose.model<VerificationRecordDocument>(
  'VerificationRecord',
  verificationRecordSchema,
);

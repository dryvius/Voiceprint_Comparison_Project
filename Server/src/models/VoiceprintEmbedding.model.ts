import mongoose, { type Document, Schema } from 'mongoose';

// 声纹 embedding 文档
export interface VoiceprintEmbeddingDocument extends Document {
  userId: string;
  embedding: number[];
  registeredAt: Date;
  updatedAt: Date;
}

// 声纹 embedding 模式
const voiceprintEmbeddingSchema = new Schema<VoiceprintEmbeddingDocument>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    embedding: {
      type: [Number],
      required: true,
    },
    registeredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    // 集合名称
    collection: 'voiceprint_embeddings',
  },
);

// 声纹 embedding 模型
export const VoiceprintEmbeddingModel = mongoose.model<VoiceprintEmbeddingDocument>(
  'VoiceprintEmbedding',
  voiceprintEmbeddingSchema,
);

// 声纹 embedding 记录
export interface VoiceprintEmbeddingRecord {
  // 用户 ID
  userId: string;
  // 声纹 embedding
  embedding: number[];
  // 注册时间
  registeredAt: string;
}

// 声纹比对结果
export interface VoiceprintCompareResult {
  // 相似度
  similarity: number;
  // 是否匹配
  isMatch: boolean;
  // 阈值
  threshold: number;
}

// 声纹验证结果
export interface VoiceprintVerifyResult extends VoiceprintCompareResult {
  // 用户 ID
  userId: string;
}

// 声纹注册结果
export interface VoiceprintRegisterResult {
  // 用户 ID
  userId: string;
  // 注册时间
  registeredAt: string;
  // 声纹 embedding 大小
  embeddingSize: number;
}

// API 响应
export interface ApiResponse<T> {
  // 是否成功
  success: boolean;
  // 数据
  data?: T;
  // 消息
  message?: string;
}

// 计算余弦相似度
export function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  // 检查向量维度是否一致
  if (vecA.length !== vecB.length) {
    throw new Error('两个声纹向量维度不一致');
  }

  // 计算点积
  let dotProduct = 0;
  // 计算向量 A 的范数
  let normA = 0;
  // 计算向量 B 的范数
  let normB = 0;

  // 计算点积
  for (let index = 0; index < vecA.length; index += 1) {
    dotProduct += vecA[index] * vecB[index];
    normA += vecA[index] * vecA[index];
    normB += vecB[index] * vecB[index];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

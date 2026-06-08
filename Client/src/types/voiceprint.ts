export interface VoiceprintCompareResult {
  similarity: number;
  isMatch: boolean;
  threshold: number;
}

export interface VoiceprintVerifyResult extends VoiceprintCompareResult {
  userId: string;
}

export interface VoiceprintRegisterResult {
  userId: string;
  registeredAt: string;
  embeddingSize: number;
}

export interface VoiceprintUsersResult {
  users: string[];
  count: number;
}

export interface HealthCheckResult {
  status: string;
  model: string;
  sampleRate: number;
  embeddingSize: number;
  similarityThreshold: number;
  database?: string;
}

import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { connectMongoDB, getMongoConnectionState } from './db/connection';
import { VoiceprintVerifier } from './services/VoiceprintVerifier';
import { MongoEmbeddingStore } from './services/MongoEmbeddingStore';
import { VerificationRecordStore } from './services/VerificationRecordStore';
import { createVoiceprintRouter } from './routes/voiceprint';
import { SERVER_CONFIG } from './config';

export async function createApp(): Promise<Express> {
  await connectMongoDB();

  const app = express();
  const verifier = new VoiceprintVerifier();
  const embeddingStore = new MongoEmbeddingStore();
  const verificationRecordStore = new VerificationRecordStore();

  await verifier.init();

  app.use(cors());
  app.use(express.json());

  // 健康检查
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        model: 'pretrained_eres2netv2.onnx',
        sampleRate: SERVER_CONFIG.sampleRate,
        embeddingSize: SERVER_CONFIG.embeddingSize,
        similarityThreshold: SERVER_CONFIG.similarityThreshold,
        database: getMongoConnectionState(),
      },
    });
  });

  // 创建声纹路由
  app.use(
    '/api/voiceprint',
    createVoiceprintRouter(verifier, embeddingStore, verificationRecordStore),
  );

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({
      success: false,
      message: error.message || '服务器内部错误',
    });
  });

  return app;
}

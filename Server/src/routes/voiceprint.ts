import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { SERVER_CONFIG } from '../config';
import { VoiceprintVerifier } from '../services/VoiceprintVerifier';
import type { EmbeddingStore } from '../services/EmbeddingStore';
import { VerificationRecordStore } from '../services/VerificationRecordStore';
import type {
  ApiResponse,
  VoiceprintCompareResult,
  VoiceprintRegisterResult,
  VoiceprintVerifyResult,
} from '../types/voiceprint';

const uploadDir = SERVER_CONFIG.uploadsDir;

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 上传文件存储配置
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  filename: (_req, file, callback) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.originalname) || '.wav';
    callback(null, `${uniqueSuffix}${extension}`);
  },
});

// 上传文件处理
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowedMimeTypes = ['audio/wav', 'audio/wave', 'audio/x-wav', 'application/octet-stream'];
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedMimeTypes.includes(file.mimetype) || extension === '.wav') {
      callback(null, true);
      return;
    }

    callback(new Error('仅支持 WAV 格式音频文件'));
  },
});

// 清理上传文件
function cleanupUploadedFile(filePath?: string): void {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

// 发送错误响应
function sendError<T>(res: Response<ApiResponse<T>>, statusCode: number, message: string): void {
  res.status(statusCode).json({ success: false, message });
}

// 创建声纹路由（注册、验证、比对、用户列表、删除用户）
export function createVoiceprintRouter(
  verifier: VoiceprintVerifier,
  embeddingStore: EmbeddingStore,
  verificationRecordStore: VerificationRecordStore,
): Router {
  const router = Router();

  // 注册声纹
  router.post('/register', upload.single('audio'), async (req: Request, res: Response) => {
    const uploadedPath = req.file?.path;
    try {
      const userId = String(req.body.userId ?? '').trim();
      if (!userId) {
        sendError(res, 400, '缺少 userId 参数');
        return;
      }
      if (!req.file) {
        sendError(res, 400, '请上传 WAV 音频文件（字段名: audio）');
        return;
      }
      // 获取声纹 embedding
      const embedding = await verifier.getEmbeddingFromFile(req.file.path);
      // 保存声纹 embedding
      const record = await embeddingStore.save(userId, embedding);
      // 返回结果
      const result: VoiceprintRegisterResult = {
        userId: record.userId,
        registeredAt: record.registeredAt,
        embeddingSize: embedding.length,
      };
      res.json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : '声纹注册失败';
      sendError(res, 500, message);
    } finally {
      cleanupUploadedFile(uploadedPath);
    }
  });

  // 验证声纹
  router.post('/verify', upload.single('audio'), async (req: Request, res: Response) => {
    const uploadedPath = req.file?.path;
    try {
      const userId = String(req.body.userId ?? '').trim();
      if (!userId) {
        sendError(res, 400, '缺少 userId 参数');
        return;
      }
      if (!req.file) {
        sendError(res, 400, '请上传 WAV 音频文件（字段名: audio）');
        return;
      }
      // 获取声纹 embedding
      const storedRecord = await embeddingStore.get(userId);
      // 如果用户尚未注册声纹，则返回错误
      if (!storedRecord) {
        sendError(res, 404, `用户 ${userId} 尚未注册声纹`);
        return;
      }
      // 获取当前声纹 embedding
      const currentEmbedding = await verifier.getEmbeddingFromFile(req.file.path);
      // 计算相似度
      const similarity = verifier.calculateSimilarity(storedRecord.embedding, currentEmbedding);
      // 获取相似度阈值
      const threshold = SERVER_CONFIG.similarityThreshold;
      // 判断是否匹配
      const isMatch = verifier.isMatch(similarity, threshold);
      const result: VoiceprintVerifyResult = {
        userId,
        similarity,
        isMatch,
        threshold,
      };
      // 保存验证记录
      await verificationRecordStore.save({
        type: 'verify',
        userId,
        similarity,
        isMatch,
        threshold,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : '声纹验证失败';
      sendError(res, 500, message);
    } finally {
      cleanupUploadedFile(uploadedPath);
    }
  });

  // 比对声纹
  router.post('/compare', upload.fields([
    { name: 'audioA', maxCount: 1 },
    { name: 'audioB', maxCount: 1 },
  ]), async (req: Request, res: Response) => {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    const audioAPath = files?.audioA?.[0]?.path;
    const audioBPath = files?.audioB?.[0]?.path;
    try {
      if (!audioAPath || !audioBPath) {
        sendError(res, 400, '请同时上传 audioA 和 audioB 两个 WAV 文件');
        return;
      }
      // 获取声纹 embedding
      const [embeddingA, embeddingB] = await Promise.all([
        verifier.getEmbeddingFromFile(audioAPath),
        verifier.getEmbeddingFromFile(audioBPath),
      ]);
      // 计算相似度
      const similarity = verifier.calculateSimilarity(embeddingA, embeddingB);
      // 获取相似度阈值
      const threshold = SERVER_CONFIG.similarityThreshold;
      // 判断是否匹配
      const isMatch = verifier.isMatch(similarity, threshold);
      // 返回结果
      const result: VoiceprintCompareResult = {
        similarity,
        isMatch,
        threshold,
      };
      // 保存比对记录
      await verificationRecordStore.save({
        type: 'compare',
        similarity,
        isMatch,
        threshold,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : '声纹比对失败';
      sendError(res, 500, message);
    } finally {
      cleanupUploadedFile(audioAPath);
      cleanupUploadedFile(audioBPath);
    }
  });

  // 获取用户列表
  router.get('/users', async (_req: Request, res: Response) => {
    try {
      const users = await embeddingStore.listUserIds();
      res.json({
        success: true,
        data: {
          users,
          count: users.length,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取用户列表失败';
      sendError(res, 500, message);
    }
  });

  // 删除用户
  router.delete('/users/:userId', async (req: Request, res: Response) => {
    try {
      const userId = req.params.userId;
      const deleted = await embeddingStore.delete(userId);
      if (!deleted) {
        sendError(res, 404, `用户 ${userId} 不存在`);
        return;
      }
      res.json({ success: true, message: `用户 ${userId} 声纹已删除` });
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除用户失败';
      sendError(res, 500, message);
    }
  });

  return router;
}

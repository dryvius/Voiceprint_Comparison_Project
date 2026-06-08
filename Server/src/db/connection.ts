import mongoose from 'mongoose';
import { SERVER_CONFIG } from '../config';

// 连接 MongoDB
export async function connectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(SERVER_CONFIG.mongoUri);
  console.log(`MongoDB 连接成功: ${SERVER_CONFIG.mongoUri}`);
}

// 断开 MongoDB 连接
export async function disconnectMongoDB(): Promise<void> {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();
}

// 获取 MongoDB 连接状态
export function getMongoConnectionState(): string {
  switch (mongoose.connection.readyState) {
    case 0:
      return 'disconnected';
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'unknown';
  }
}

import 'dotenv/config';
import { createApp } from './app';
import { SERVER_CONFIG } from './config';

async function bootstrap(): Promise<void> {
  const app = await createApp();

  app.listen(SERVER_CONFIG.port, () => {
    console.log(`声纹比对服务已启动: http://localhost:${SERVER_CONFIG.port}`);
    console.log(`健康检查: http://localhost:${SERVER_CONFIG.port}/api/health`);
  });
}

bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : '服务启动失败';
  console.error(message);
  process.exit(1);
});

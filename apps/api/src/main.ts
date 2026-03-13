import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // 開啟 CORS，允許前端存取
  app.enableCors();
  await app.listen(process.env.PORT ?? 3002);
}
bootstrap();

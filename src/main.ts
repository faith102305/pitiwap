import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Enable Validation Pipe (This prevents data issues)
  app.useGlobalPipes(new ValidationPipe());

  // 2. Enable CORS (Optional, but good if connecting from a frontend later)
  app.enableCors();

  await app.listen(3000);
}
bootstrap();
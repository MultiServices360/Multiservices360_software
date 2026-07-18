import 'reflect-metadata';
import dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

dotenv.config({ path: '.env' });

async function bootstrap() {
  const nodeEnvironment = process.env.NODE_ENVIRONMENT ?? 'development';

  // ? Strategy to handle .env
  if (nodeEnvironment === 'production') {
    dotenv.config({
      path: '.env.production',
      override: true,
    });
  }

  // * create Nestjs Application
  const app = await NestFactory.create(AppModule);

  // * Global prefix
  app.setGlobalPrefix('api/v1');

  // TODO: cors configuration

  // * Port listen
  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`Api running on port http://localhost:${port}/api/v1`);
}
void bootstrap();

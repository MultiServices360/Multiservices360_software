import 'reflect-metadata';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from './core/config/index.js';
import { AllExceptionsFilter } from './core/filters/all-exceptions.filter.js';

dotenv.config({ path: '.env' });

async function bootstrap() {
  const nodeEnvironment = process.env.NODE_ENVIRONMENT ?? 'development';

  if (nodeEnvironment === 'production') {
    dotenv.config({
      path: '.env.production',
      override: true,
    });
  }

  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new AllExceptionsFilter());
  app.use(cookieParser());
  app.enableCors(configService.getCorsSettings());
  app.enableShutdownHooks();

  const port = configService.port;
  await app.listen(port);

  console.log(`Api running on port http://localhost:${port}/api/v1`);
}

bootstrap().catch((error: unknown) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});

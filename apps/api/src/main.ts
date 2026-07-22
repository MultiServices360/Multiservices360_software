import 'reflect-metadata';
import dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from './core/config/index.js';
import { AllExceptionsFilter } from './core/exceptions/all-exceptions.filter.js';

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
  const configService = app.get(ConfigService);

  // * Global prefix
  app.setGlobalPrefix('api/v1');

  // * Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // TODO: enable cookies parsing middleware

  // * CORS configuration
  app.enableCors(configService.getCorsSettings());

  // TODO: enable shutdown hooks
  app.enableShutdownHooks();

  // * Port listen
  const port = configService.port;
  await app.listen(port);

  console.log(`Api running on port http://localhost:${port}/api/v1`);
}

bootstrap().catch((error: unknown) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});

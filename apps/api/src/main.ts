import 'reflect-metadata';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from './core/config/index';
import { AllExceptionsFilter } from './core/filters/all-exceptions.filter';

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

  // Nest + ScheduleModule/Socket.IO can keep the event loop alive after SIGINT
  // under turbo/nest --watch on Windows. Force-exit after a short grace period.
  if (!configService.isProduction) {
    const forceExitMs = 4_000;
    const onSignal = (signal: NodeJS.Signals) => {
      setTimeout(() => {
        console.warn(
          `Dev shutdown timed out after ${forceExitMs}ms (${signal}); forcing exit`,
        );
        process.exit(0);
      }, forceExitMs).unref();
    };
    process.once('SIGINT', () => onSignal('SIGINT'));
    process.once('SIGTERM', () => onSignal('SIGTERM'));
  }
}

bootstrap().catch((error: unknown) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});

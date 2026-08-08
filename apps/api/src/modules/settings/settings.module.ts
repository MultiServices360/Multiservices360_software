import { Module, forwardRef } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { GetAppSettingsUseCase } from './application/use-cases/get-app-settings.use-case';
import { UpdateAppSettingsUseCase } from './application/use-cases/update-app-settings.use-case';
import { AppSettingsRepository } from './domain/repositories/app-settings.repository';
import { PrismaAppSettingsRepository } from './infrastructure/persistence/prisma-app-settings.repository';
import { SettingsController } from './interface/controllers/settings.controller';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [SettingsController],
  providers: [
    GetAppSettingsUseCase,
    UpdateAppSettingsUseCase,
    {
      provide: AppSettingsRepository,
      useClass: PrismaAppSettingsRepository,
    },
  ],
  exports: [AppSettingsRepository],
})
export class SettingsModule {}

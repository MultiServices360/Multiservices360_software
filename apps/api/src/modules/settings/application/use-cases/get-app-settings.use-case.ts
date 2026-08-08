import { Injectable } from '@nestjs/common';

import { AppSettings } from '../../domain/entities/app-settings.entity';
import { AppSettingsRepository } from '../../domain/repositories/app-settings.repository';

@Injectable()
export class GetAppSettingsUseCase {
  constructor(private readonly settingsRepository: AppSettingsRepository) {}

  async execute(): Promise<AppSettings> {
    return this.settingsRepository.getOrCreate();
  }
}

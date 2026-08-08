import { Injectable } from '@nestjs/common';
import type { UpdateAppSettingsDto } from '@ms360/shared';

import { AppSettings } from '../../domain/entities/app-settings.entity';
import { AppSettingsRepository } from '../../domain/repositories/app-settings.repository';

@Injectable()
export class UpdateAppSettingsUseCase {
  constructor(private readonly settingsRepository: AppSettingsRepository) {}

  async execute(dto: UpdateAppSettingsDto): Promise<AppSettings> {
    return this.settingsRepository.update(dto);
  }
}

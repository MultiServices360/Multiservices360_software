import type { UpdateAppSettingsDto } from '@ms360/shared';

import type { AppSettings } from '../entities/app-settings.entity';

export abstract class AppSettingsRepository {
  /** Returns the singleton row, creating defaults if missing. */
  abstract getOrCreate(): Promise<AppSettings>;

  abstract update(dto: UpdateAppSettingsDto): Promise<AppSettings>;
}

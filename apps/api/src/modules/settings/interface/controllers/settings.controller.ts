import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { USER_ROLES, updateAppSettingsSchema } from '@ms360/shared';
import type { UpdateAppSettingsDto } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { GetAppSettingsUseCase } from '../../application/use-cases/get-app-settings.use-case';
import { UpdateAppSettingsUseCase } from '../../application/use-cases/update-app-settings.use-case';
import { AppSettingsResponseMapper } from '../mappers/app-settings.response-mapper';

@Controller('settings')
export class SettingsController {
  constructor(
    private readonly getAppSettings: GetAppSettingsUseCase,
    private readonly updateAppSettings: UpdateAppSettingsUseCase,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getSettings() {
    const settings = await this.getAppSettings.execute();
    return AppSettingsResponseMapper.toResponse(settings);
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN)
  async patchSettings(
    @Body(new ZodValidationPipe(updateAppSettingsSchema))
    dto: UpdateAppSettingsDto,
  ) {
    const settings = await this.updateAppSettings.execute(dto);
    return AppSettingsResponseMapper.toResponse(settings);
  }
}

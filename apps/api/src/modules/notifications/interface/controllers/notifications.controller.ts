import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  type RenewalNotificationResponseDto,
  sendManualReminderSchema,
  type SendManualReminderDto,
  USER_ROLES,
} from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import {
  DispatchDueRenewalRemindersUseCase,
  type DispatchRemindersResult,
} from '../../application/use-cases/dispatch-due-renewal-reminders.use-case';
import { SendManualRenewalReminderUseCase } from '../../application/use-cases/send-manual-renewal-reminder.use-case';
import { RenewalNotificationRepository } from '../../domain/repositories/renewal-notification.repository';
import { NotificationResponseMapper } from '../mappers/notification.response-mapper';

@Controller('api/v1/notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(
    private readonly sendManualRenewalReminderUseCase: SendManualRenewalReminderUseCase,
    private readonly dispatchRemindersUseCase: DispatchDueRenewalRemindersUseCase,
    private readonly notificationRepository: RenewalNotificationRepository,
  ) {}

  @Post('devices/:deviceId/notify-renewal')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async notifyRenewal(
    @Param('deviceId') deviceId: string,
    @Body(new ZodValidationPipe(sendManualReminderSchema))
    dto: SendManualReminderDto,
  ): Promise<RenewalNotificationResponseDto> {
    const notification = await this.sendManualRenewalReminderUseCase.execute({
      deviceId,
      ...(dto.customNote ? { customNote: dto.customNote } : {}),
    });
    return NotificationResponseMapper.toResponseDto(notification);
  }

  @Get('devices/:deviceId/status')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getDeviceNotificationStatus(
    @Param('deviceId') deviceId: string,
  ): Promise<RenewalNotificationResponseDto | null> {
    const notification =
      await this.notificationRepository.findRecentByDevice(deviceId);
    return notification
      ? NotificationResponseMapper.toResponseDto(notification)
      : null;
  }

  @Post('dispatch-daily')
  @Roles(USER_ROLES.ADMIN)
  async dispatchDaily(): Promise<DispatchRemindersResult> {
    return this.dispatchRemindersUseCase.execute();
  }
}

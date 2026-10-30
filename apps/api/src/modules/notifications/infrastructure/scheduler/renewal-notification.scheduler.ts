import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DispatchDueRenewalRemindersUseCase } from '../../application/use-cases/dispatch-due-renewal-reminders.use-case';

@Injectable()
export class RenewalNotificationScheduler {
  private readonly logger = new Logger(RenewalNotificationScheduler.name);

  constructor(
    private readonly dispatchRemindersUseCase: DispatchDueRenewalRemindersUseCase,
  ) {}

  /**
   * Daily at 09:00 AM America/La_Paz (Bolivia Time).
   */
  @Cron('0 9 * * *', {
    name: 'daily-renewal-reminders',
    timeZone: 'America/La_Paz',
  })
  async handleDailyCron(): Promise<void> {
    this.logger.log(
      'Cron triggered: Running scheduled daily renewal reminders...',
    );
    try {
      await this.dispatchRemindersUseCase.execute();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      const errorStack = err instanceof Error ? err.stack : undefined;
      this.logger.error(
        `Error in renewal reminders cron: ${errorMsg}`,
        errorStack,
      );
    }
  }
}

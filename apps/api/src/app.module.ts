import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { AuthModule } from './modules/auth/auth.module';
import { CustomersModule } from './modules/customers/customers.module';
import { FinanceModule } from './modules/finance/finance.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PgsharpModule } from './modules/pgsharp/pgsharp.module';
import { SettingsModule } from './modules/settings/settings.module';
import { StaffModule } from './modules/staff/staff.module';
import { TopUpModule } from './modules/topup/topup.module';
import { PlatformModule } from './modules/platforms/platform.module';
import { ConfigModule } from './core/config/index';
import { DatabaseModule } from './core/database/index';
import { MailModule } from './core/mail/index';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule,
    DatabaseModule,
    MailModule,
    AuthModule,
    StaffModule,
    SettingsModule,
    PgsharpModule,
    FinanceModule,
    TopUpModule,
    PlatformModule,
    CustomersModule,
    NotificationsModule,
  ],
})
export class AppModule {}

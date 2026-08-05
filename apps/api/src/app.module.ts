import { Module } from '@nestjs/common';

import { AuthModule } from './modules/auth/auth.module';
import { StaffModule } from './modules/staff/staff.module';
import { ConfigModule } from './core/config/index';
import { DatabaseModule } from './core/database/index';
import { MailModule } from './core/mail/index';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    MailModule,
    AuthModule,
    StaffModule,
  ],
})
export class AppModule {}

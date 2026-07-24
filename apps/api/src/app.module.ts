import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module.js';
import { StaffModule } from './modules/staff/staff.module.js';
import { ConfigModule } from './core/config/index.js';
import { DatabaseModule } from './core/database/index.js';

@Module({
  imports: [ConfigModule, DatabaseModule, AuthModule, StaffModule],
})
export class AppModule {}

import { Module } from '@nestjs/common';

import { StaffModule } from '../staff/staff.module.js';
import { AuthController } from './interface/controllers/auth.controller.js';

/**
 * Auth owns session/token aggregates (refresh, email verification, password reset).
 * Staff owns the User/Staff aggregate — Auth consumes StaffRepository via StaffModule.
 */
@Module({
  imports: [StaffModule],
  controllers: [AuthController],
  providers: [],
})
export class AuthModule {}

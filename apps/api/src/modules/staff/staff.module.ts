import { Module } from '@nestjs/common';

import { StaffController } from './interface/controllers/staff.controller.js';

@Module({
  imports: [],
  controllers: [StaffController],
  providers: [],
})
export class StaffModule {}

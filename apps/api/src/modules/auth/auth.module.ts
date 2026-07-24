import { Module } from '@nestjs/common';

// * imports from other modules
import { AuthController } from './interface/controllers/auth.controller.js';

@Module({
  imports: [],
  controllers: [AuthController],
  providers: [],
})
export class AuthModule {}

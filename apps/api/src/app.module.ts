import { Module } from '@nestjs/common';
import { ConfigModule } from './core/config/index.js';

@Module({
  imports: [ConfigModule],
})
export class AppModule {}

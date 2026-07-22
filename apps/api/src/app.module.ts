import { Module } from '@nestjs/common';
import { ConfigModule } from './core/config/index.js';
import { DatabaseModule } from './core/database/index.js';

@Module({
  imports: [ConfigModule, DatabaseModule],
})
export class AppModule {}

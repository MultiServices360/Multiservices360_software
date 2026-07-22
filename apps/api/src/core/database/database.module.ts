import { Module } from '@nestjs/common';
import { PostgresqlService } from './postgresql.service.js';

@Module({
  imports: [],
  providers: [PostgresqlService],
  exports: [PostgresqlService],
})
export class DatabaseModule {}

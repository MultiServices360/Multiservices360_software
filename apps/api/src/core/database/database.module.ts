import { Global, Module } from '@nestjs/common';
import { PostgresqlService } from './postgresql.service.js';

@Global()
@Module({
  imports: [],
  providers: [PostgresqlService],
  exports: [PostgresqlService],
})
export class DatabaseModule {}

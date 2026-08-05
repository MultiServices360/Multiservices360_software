import { Global, Module } from '@nestjs/common';
import { PostgresqlService } from './postgresql.service';

@Global()
@Module({
  imports: [],
  providers: [PostgresqlService],
  exports: [PostgresqlService],
})
export class DatabaseModule {}

import { Module, Global } from '@nestjs/common';
import { ENV_CONFIG } from './config.constant';
import { envConfigSchema } from './config.schema';
import { ConfigService } from './config.service';

@Global()
@Module({
  providers: [
    {
      provide: ENV_CONFIG,
      useFactory: () => envConfigSchema.parse(process.env),
    },
    ConfigService,
  ],
  exports: [ConfigService],
})
export class ConfigModule {}

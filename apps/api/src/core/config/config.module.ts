import { Module, Global } from '@nestjs/common';
import { ENV_CONFIG } from './config.constant.js';
import { ConfigService, envConfigSchema } from './index.js';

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

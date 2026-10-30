import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { greenApiWebhookSchema, type GreenApiWebhookDto } from '@ms360/shared';

import { ConfigService } from '../../../../core/config';
import { ZodValidationPipe } from '../../../../core/pipes';
import { ProcessGreenApiWebhookUseCase } from '../../application/use-cases/process-green-api-webhook.use-case';

@Controller('api/v1/webhooks/green-api')
export class GreenApiWebhookController {
  private readonly logger = new Logger(GreenApiWebhookController.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly processWebhookUseCase: ProcessGreenApiWebhookUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-green-api-secret') customSecret: string | undefined,
    @Body(new ZodValidationPipe(greenApiWebhookSchema))
    payload: GreenApiWebhookDto,
  ): Promise<{ status: string }> {
    const secret = this.configService.greenApiWebhookSecret;

    if (secret) {
      const incoming = authorization || customSecret;
      if (incoming !== secret && incoming !== `Bearer ${secret}`) {
        this.logger.warn(
          'Rejected Green-API webhook: Unauthorized secret token',
        );
        throw new UnauthorizedException('Invalid webhook authorization');
      }
    }

    await this.processWebhookUseCase.execute(payload);
    return { status: 'success' };
  }
}

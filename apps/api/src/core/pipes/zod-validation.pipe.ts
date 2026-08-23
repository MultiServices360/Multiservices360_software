import {
  PipeTransform,
  BadRequestException,
  type ArgumentMetadata,
} from '@nestjs/common';
import { flattenError, type ZodType } from 'zod';

/**
 * Validates the incoming value against a Zod schema from `@ms360/shared`.
 * Use as a route-scoped pipe: `@Body(new ZodValidationPipe(createStaffSchema))`.
 */
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Fallo de validación',
        errors: flattenError(result.error),
      });
    }

    return result.data;
  }
}

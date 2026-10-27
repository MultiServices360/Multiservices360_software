import { Injectable } from '@nestjs/common';

import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class DeleteTopUpOrderUseCase {
  constructor(private readonly repository: TopUpRepository) {}

  execute(id: string): Promise<void> {
    return this.repository.deleteOrder(id);
  }
}

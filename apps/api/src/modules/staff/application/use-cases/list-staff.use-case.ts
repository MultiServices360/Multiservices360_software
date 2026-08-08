import { Injectable } from '@nestjs/common';
import type { ListStaffQueryDto } from '@ms360/shared';

import { Staff } from '../../domain/entities/staff.entity';
import { StaffRepository } from '../../domain/repositories/staff.repository';

export type ListStaffResult = {
  items: Staff[];
  total: number;
  page: number;
  pageSize: number;
};

@Injectable()
export class ListStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(query: ListStaffQueryDto): Promise<ListStaffResult> {
    const page = query.page;
    const pageSize = query.pageSize;
    const skip = (page - 1) * pageSize;

    const { items, total } = await this.staffRepository.findPage({
      skip,
      take: pageSize,
      q: query.q ?? '',
      status: query.status,
    });

    return { items, total, page, pageSize };
  }
}

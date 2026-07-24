import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('staff')
export class StaffController {
  constructor() {}

  /**
   * Get all staff members
   * @returns staff members array
   */
  @Get()
  getStaff() {
    return 'Hello World';
  }

  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  createStaff() {
    return 'Hello World';
  }
}

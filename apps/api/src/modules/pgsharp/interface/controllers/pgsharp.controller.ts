import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';

import { AssignGamingSlotUseCase } from '../../application/use-cases/assign-gaming-slot.use-case';
import { CreateGamingAccountUseCase } from '../../application/use-cases/create-gaming-account.use-case';
import { CreateGamingMailboxUseCase } from '../../application/use-cases/create-gaming-mailbox.use-case';
import { CreateGamingProductUseCase } from '../../application/use-cases/create-gaming-product.use-case';
import { DeleteGamingAccountUseCase } from '../../application/use-cases/delete-gaming-account.use-case';
import { DeleteGamingDeviceUseCase } from '../../application/use-cases/delete-gaming-device.use-case';
import { DeleteGamingMailboxUseCase } from '../../application/use-cases/delete-gaming-mailbox.use-case';
import { GetGamingAccountUseCase } from '../../application/use-cases/get-gaming-account.use-case';
import { GetGamingMetricsUseCase } from '../../application/use-cases/get-gaming-metrics.use-case';
import { ListGamingAccountsUseCase } from '../../application/use-cases/list-gaming-accounts.use-case';
import { ListGamingMailboxesUseCase } from '../../application/use-cases/list-gaming-mailboxes.use-case';
import { ListGamingProductsUseCase } from '../../application/use-cases/list-gaming-products.use-case';
import { ListRenewalsBoardUseCase } from '../../application/use-cases/list-renewals-board.use-case';
import { LookupGamingUseCase } from '../../application/use-cases/lookup-gaming.use-case';
import { MigratePayersToExistingKeyUseCase } from '../../application/use-cases/migrate-payers-to-existing-key.use-case';
import { MigratePayersToNewKeyUseCase } from '../../application/use-cases/migrate-payers-to-new-key.use-case';
import { ReleaseGamingSlotUseCase } from '../../application/use-cases/release-gaming-slot.use-case';
import { RenewGamingKeyUseCase } from '../../application/use-cases/renew-gaming-key.use-case';
import { SetPrepaidRenewalUseCase } from '../../application/use-cases/set-prepaid-renewal.use-case';
import { UnsetPrepaidRenewalUseCase } from '../../application/use-cases/unset-prepaid-renewal.use-case';
import { UpdateGamingAccountUseCase } from '../../application/use-cases/update-gaming-account.use-case';
import { UpdateGamingMailboxUseCase } from '../../application/use-cases/update-gaming-mailbox.use-case';
import { UpdateGamingSlotUseCase } from '../../application/use-cases/update-gaming-slot.use-case';
import {
  assignGamingSlotSchema,
  createGamingAccountSchema,
  createGamingMailboxSchema,
  createGamingProductSchema,
  gamingAccountIdSchema,
  gamingDeviceIdSchema,
  gamingLookupQuerySchema,
  gamingMailboxIdSchema,
  listGamingAccountsQuerySchema,
  migratePayersToExistingKeySchema,
  migratePayersToNewKeySchema,
  prepaidGamingRenewalSchema,
  renewalsBoardQuerySchema,
  renewGamingKeySchema,
  updateGamingAccountSchema,
  updateGamingMailboxSchema,
  updateGamingSlotSchema,
  type AssignGamingSlotDto,
  type CreateGamingAccountDto,
  type CreateGamingMailboxDto,
  type CreateGamingProductDto,
  type GamingAccountIdDto,
  type GamingDeviceIdDto,
  type GamingLookupQueryDto,
  type GamingMailboxIdDto,
  type ListGamingAccountsQueryDto,
  type MigratePayersToExistingKeyDto,
  type MigratePayersToNewKeyDto,
  type PrepaidGamingRenewalDto,
  type RenewalsBoardQueryDto,
  type RenewGamingKeyDto,
  type UpdateGamingAccountDto,
  type UpdateGamingMailboxDto,
  type UpdateGamingSlotDto,
} from '../dto/pgsharp.dto';
import { GamingResponseMapper } from '../mappers/gaming.response-mapper';

@Controller('gaming')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PgsharpController {
  constructor(
    private readonly createGamingAccount: CreateGamingAccountUseCase,
    private readonly listGamingAccounts: ListGamingAccountsUseCase,
    private readonly getGamingAccount: GetGamingAccountUseCase,
    private readonly updateGamingAccount: UpdateGamingAccountUseCase,
    private readonly deleteGamingAccount: DeleteGamingAccountUseCase,
    private readonly assignGamingSlot: AssignGamingSlotUseCase,
    private readonly getGamingMetrics: GetGamingMetricsUseCase,
    private readonly listGamingProducts: ListGamingProductsUseCase,
    private readonly createGamingProduct: CreateGamingProductUseCase,
    private readonly listRenewalsBoard: ListRenewalsBoardUseCase,
    private readonly lookupGaming: LookupGamingUseCase,
    private readonly renewGamingKey: RenewGamingKeyUseCase,
    private readonly migratePayersToNewKey: MigratePayersToNewKeyUseCase,
    private readonly migratePayersToExistingKey: MigratePayersToExistingKeyUseCase,
    private readonly listGamingMailboxes: ListGamingMailboxesUseCase,
    private readonly createGamingMailbox: CreateGamingMailboxUseCase,
    private readonly updateGamingMailbox: UpdateGamingMailboxUseCase,
    private readonly deleteGamingMailbox: DeleteGamingMailboxUseCase,
    private readonly updateGamingSlot: UpdateGamingSlotUseCase,
    private readonly setPrepaidRenewal: SetPrepaidRenewalUseCase,
    private readonly unsetPrepaidRenewal: UnsetPrepaidRenewalUseCase,
    private readonly releaseGamingSlot: ReleaseGamingSlotUseCase,
    private readonly deleteGamingDevice: DeleteGamingDeviceUseCase,
  ) {}

  @Get('metrics')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async metrics() {
    return this.getGamingMetrics.execute();
  }

  @Get('mailboxes')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async mailboxes() {
    const items = await this.listGamingMailboxes.execute();
    return { items };
  }

  @Post('mailboxes')
  @HttpCode(HttpStatus.CREATED)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async createMailbox(
    @Body(new ZodValidationPipe(createGamingMailboxSchema))
    dto: CreateGamingMailboxDto,
  ) {
    return this.createGamingMailbox.execute(dto);
  }

  @Patch('mailboxes/:id')
  @Roles(USER_ROLES.ADMIN)
  async updateMailbox(
    @Param(new ZodValidationPipe(gamingMailboxIdSchema))
    params: GamingMailboxIdDto,
    @Body(new ZodValidationPipe(updateGamingMailboxSchema))
    dto: UpdateGamingMailboxDto,
  ) {
    return this.updateGamingMailbox.execute(params.id, dto);
  }

  @Delete('mailboxes/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(USER_ROLES.ADMIN)
  async deleteMailbox(
    @Param(new ZodValidationPipe(gamingMailboxIdSchema))
    params: GamingMailboxIdDto,
  ) {
    await this.deleteGamingMailbox.execute(params.id);
  }

  @Get('renewals')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async renewals(
    @Query(new ZodValidationPipe(renewalsBoardQuerySchema))
    query: RenewalsBoardQueryDto,
  ) {
    const accounts = await this.listRenewalsBoard.execute(query);
    return accounts.map((account) =>
      GamingResponseMapper.toAccountResponse(account),
    );
  }

  @Get('lookup')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async lookup(
    @Query(new ZodValidationPipe(gamingLookupQuerySchema))
    query: GamingLookupQueryDto,
  ) {
    const result = await this.lookupGaming.execute(query);
    return GamingResponseMapper.toLookupResponse(result);
  }

  @Get('products')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async products() {
    return this.listGamingProducts.execute();
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  @Roles(USER_ROLES.ADMIN)
  async createProduct(
    @Body(new ZodValidationPipe(createGamingProductSchema))
    dto: CreateGamingProductDto,
  ) {
    return this.createGamingProduct.execute(dto);
  }

  @Get('accounts')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async listAccounts(
    @Query(new ZodValidationPipe(listGamingAccountsQuerySchema))
    query: ListGamingAccountsQueryDto,
  ) {
    const page = await this.listGamingAccounts.execute(query);
    return {
      items: page.items.map((account) =>
        GamingResponseMapper.toAccountResponse(account),
      ),
      total: page.total,
      page: page.page,
      pageSize: page.pageSize,
    };
  }

  @Post('accounts')
  @HttpCode(HttpStatus.CREATED)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async createAccount(
    @Body(new ZodValidationPipe(createGamingAccountSchema))
    dto: CreateGamingAccountDto,
  ) {
    const account = await this.createGamingAccount.execute(dto);
    return GamingResponseMapper.toAccountResponse(account);
  }

  @Get('accounts/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async getAccount(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
  ) {
    const account = await this.getGamingAccount.execute(params.id);
    return GamingResponseMapper.toAccountResponse(account);
  }

  @Patch('accounts/:id')
  @Roles(USER_ROLES.ADMIN)
  async updateAccount(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
    @Body(new ZodValidationPipe(updateGamingAccountSchema))
    dto: UpdateGamingAccountDto,
  ) {
    const account = await this.updateGamingAccount.execute(params.id, dto);
    return GamingResponseMapper.toAccountResponse(account);
  }

  @Delete('accounts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(USER_ROLES.ADMIN)
  async deleteAccount(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
  ) {
    await this.deleteGamingAccount.execute(params.id);
  }

  @Post('accounts/:id/renew')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async renew(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
    @Body(new ZodValidationPipe(renewGamingKeySchema)) dto: RenewGamingKeyDto,
  ) {
    const result = await this.renewGamingKey.execute(params.id, dto);
    return GamingResponseMapper.toRenewResponse(result);
  }

  @Post('accounts/:id/migrate')
  @HttpCode(HttpStatus.CREATED)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async migrate(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
    @Body(new ZodValidationPipe(migratePayersToNewKeySchema))
    dto: MigratePayersToNewKeyDto,
  ) {
    const result = await this.migratePayersToNewKey.execute(params.id, dto);
    return GamingResponseMapper.toMigrateResponse(result);
  }

  @Post('accounts/:id/migrate-existing')
  @HttpCode(HttpStatus.OK)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async migrateExisting(
    @Param(new ZodValidationPipe(gamingAccountIdSchema))
    params: GamingAccountIdDto,
    @Body(new ZodValidationPipe(migratePayersToExistingKeySchema))
    dto: MigratePayersToExistingKeyDto,
  ) {
    const result = await this.migratePayersToExistingKey.execute(
      params.id,
      dto,
    );
    return GamingResponseMapper.toMigrateResponse(result);
  }

  @Post('devices/:id/assign')
  @HttpCode(HttpStatus.CREATED)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async assign(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
    @Body(new ZodValidationPipe(assignGamingSlotSchema))
    dto: AssignGamingSlotDto,
  ) {
    const result = await this.assignGamingSlot.execute(params.id, dto);
    return GamingResponseMapper.toAssignResponse(result);
  }

  @Patch('devices/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async updateSlot(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
    @Body(new ZodValidationPipe(updateGamingSlotSchema))
    dto: UpdateGamingSlotDto,
  ) {
    const result = await this.updateGamingSlot.execute(params.id, dto);
    return GamingResponseMapper.toSlotActionResponse(result);
  }

  @Post('devices/:id/prepaid-renewal')
  @HttpCode(HttpStatus.OK)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async setPrepaid(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
    @Body(new ZodValidationPipe(prepaidGamingRenewalSchema))
    dto: PrepaidGamingRenewalDto,
  ) {
    const result = await this.setPrepaidRenewal.execute(params.id, dto);
    return GamingResponseMapper.toSlotActionResponse(result);
  }

  @Delete('devices/:id/prepaid-renewal')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async unsetPrepaid(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
  ) {
    const result = await this.unsetPrepaidRenewal.execute(params.id);
    return GamingResponseMapper.toSlotActionResponse(result);
  }

  @Post('devices/:id/release')
  @HttpCode(HttpStatus.OK)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async release(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
  ) {
    const result = await this.releaseGamingSlot.execute(params.id);
    return GamingResponseMapper.toSlotActionResponse(result);
  }

  @Delete('devices/:id')
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async deleteDevice(
    @Param(new ZodValidationPipe(gamingDeviceIdSchema))
    params: GamingDeviceIdDto,
  ) {
    const result = await this.deleteGamingDevice.execute(params.id);
    return GamingResponseMapper.toSlotActionResponse(result);
  }
}

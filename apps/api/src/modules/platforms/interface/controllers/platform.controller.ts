import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import { ZodValidationPipe } from '../../../../core/pipes';
import { CurrentUser } from '../../../auth/interface/decorators/current-user.decorator';
import { Roles } from '../../../auth/interface/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/interface/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/interface/guards/roles.guard';
import type { AccessTokenPayload } from '../../../auth/domain/services/jwt-token.service';
import {
  CreatePlatformOfferUseCase,
  ListPlatformOffersUseCase,
  UpdatePlatformOfferUseCase,
} from '../../application/use-cases/platform-offer.use-cases';
import {
  CreatePlatformOrderUseCase,
  DeletePlatformOrderUseCase,
  FailPlatformOrderUseCase,
  GetPlatformOrderUseCase,
  ListPlatformOrdersUseCase,
  RefundPlatformOrderUseCase,
  UpdatePlatformOrderUseCase,
} from '../../application/use-cases/platform-order.use-cases';
import {
  CreatePlatformSkuUseCase,
  ListPlatformSkusUseCase,
  UpdatePlatformSkuUseCase,
} from '../../application/use-cases/platform-sku.use-cases';
import {
  CreatePlatformSupplierUseCase,
  ListPlatformSuppliersUseCase,
  UpdatePlatformSupplierUseCase,
} from '../../application/use-cases/platform-supplier.use-cases';
import {
  createPlatformOfferSchema,
  createPlatformOrderSchema,
  createPlatformSkuSchema,
  createPlatformSupplierSchema,
  listPlatformOrdersQuerySchema,
  listPlatformSkusQuerySchema,
  platformRefundSchema,
  updatePlatformOfferSchema,
  updatePlatformOrderSchema,
  updatePlatformSkuSchema,
  updatePlatformSupplierSchema,
  type CreatePlatformOfferDto,
  type CreatePlatformOrderDto,
  type CreatePlatformSkuDto,
  type CreatePlatformSupplierDto,
  type ListPlatformOrdersQueryDto,
  type ListPlatformSkusQueryDto,
  type PlatformRefundDto,
  type UpdatePlatformOfferDto,
  type UpdatePlatformOrderDto,
  type UpdatePlatformSkuDto,
  type UpdatePlatformSupplierDto,
} from '../dto';
import { PlatformResponseMapper } from '../mappers/platform.response-mapper';

@Controller('platforms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
export class PlatformController {
  constructor(
    private readonly listSuppliers: ListPlatformSuppliersUseCase,
    private readonly createSupplier: CreatePlatformSupplierUseCase,
    private readonly updateSupplier: UpdatePlatformSupplierUseCase,
    private readonly listSkus: ListPlatformSkusUseCase,
    private readonly createSku: CreatePlatformSkuUseCase,
    private readonly updateSku: UpdatePlatformSkuUseCase,
    private readonly listOffers: ListPlatformOffersUseCase,
    private readonly createOffer: CreatePlatformOfferUseCase,
    private readonly updateOffer: UpdatePlatformOfferUseCase,
    private readonly listOrders: ListPlatformOrdersUseCase,
    private readonly getOrder: GetPlatformOrderUseCase,
    private readonly createOrder: CreatePlatformOrderUseCase,
    private readonly updateOrder: UpdatePlatformOrderUseCase,
    private readonly deleteOrder: DeletePlatformOrderUseCase,
    private readonly failOrder: FailPlatformOrderUseCase,
    private readonly refundOrder: RefundPlatformOrderUseCase,
  ) {}

  @Get('suppliers')
  async getSuppliers() {
    const items = await this.listSuppliers.execute();
    return items.map((item) => PlatformResponseMapper.toSupplier(item));
  }

  @Post('suppliers')
  async postSupplier(
    @Body(new ZodValidationPipe(createPlatformSupplierSchema))
    dto: CreatePlatformSupplierDto,
  ) {
    const supplier = await this.createSupplier.execute(dto);
    return PlatformResponseMapper.toSupplier(supplier);
  }

  @Patch('suppliers/:id')
  async patchSupplier(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePlatformSupplierSchema))
    dto: UpdatePlatformSupplierDto,
  ) {
    const supplier = await this.updateSupplier.execute(id, dto);
    return PlatformResponseMapper.toSupplier(supplier);
  }

  @Get('skus')
  async getSkus(
    @Query(new ZodValidationPipe(listPlatformSkusQuerySchema))
    query: ListPlatformSkusQueryDto,
  ) {
    const items = await this.listSkus.execute(query);
    return items.map((item) => PlatformResponseMapper.toSku(item));
  }

  @Post('skus')
  async postSku(
    @Body(new ZodValidationPipe(createPlatformSkuSchema))
    dto: CreatePlatformSkuDto,
  ) {
    const sku = await this.createSku.execute(dto);
    return PlatformResponseMapper.toSku(sku);
  }

  @Patch('skus/:id')
  async patchSku(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePlatformSkuSchema))
    dto: UpdatePlatformSkuDto,
  ) {
    const sku = await this.updateSku.execute(id, dto);
    return PlatformResponseMapper.toSku(sku);
  }

  @Get('offers')
  async getOffers() {
    const items = await this.listOffers.execute();
    return items.map((item) => PlatformResponseMapper.toOffer(item));
  }

  @Post('offers')
  async postOffer(
    @Body(new ZodValidationPipe(createPlatformOfferSchema))
    dto: CreatePlatformOfferDto,
  ) {
    const offer = await this.createOffer.execute(dto);
    return PlatformResponseMapper.toOffer(offer);
  }

  @Patch('offers/:id')
  async patchOffer(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePlatformOfferSchema))
    dto: UpdatePlatformOfferDto,
  ) {
    const offer = await this.updateOffer.execute(id, dto);
    return PlatformResponseMapper.toOffer(offer);
  }

  @Get('orders')
  async getOrders(
    @Query(new ZodValidationPipe(listPlatformOrdersQuerySchema))
    query: ListPlatformOrdersQueryDto,
  ) {
    const page = await this.listOrders.execute(query);
    return {
      ...page,
      items: page.items.map((item) => PlatformResponseMapper.toOrder(item)),
    };
  }

  @Get('orders/:id')
  async getOrderById(@Param('id') id: string) {
    const order = await this.getOrder.execute(id);
    return PlatformResponseMapper.toOrder(order);
  }

  @Post('orders')
  async postOrder(
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(createPlatformOrderSchema))
    dto: CreatePlatformOrderDto,
  ) {
    const order = await this.createOrder.execute(dto, user.sub);
    return PlatformResponseMapper.toOrder(order);
  }

  @Post('orders/:id/fail')
  async postFail(@Param('id') id: string) {
    const order = await this.failOrder.execute(id);
    return PlatformResponseMapper.toOrder(order);
  }

  @Post('orders/:id/refund')
  async postRefund(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(platformRefundSchema))
    dto: PlatformRefundDto,
  ) {
    const order = await this.refundOrder.execute(id, dto);
    return PlatformResponseMapper.toOrder(order);
  }

  @Patch('orders/:id')
  @Roles(USER_ROLES.ADMIN)
  async patchOrder(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePlatformOrderSchema))
    dto: UpdatePlatformOrderDto,
  ) {
    const order = await this.updateOrder.execute(id, dto);
    return PlatformResponseMapper.toOrder(order);
  }

  @Delete('orders/:id')
  @Roles(USER_ROLES.ADMIN)
  async deleteOrderById(@Param('id') id: string) {
    await this.deleteOrder.execute(id);
    return { ok: true };
  }
}

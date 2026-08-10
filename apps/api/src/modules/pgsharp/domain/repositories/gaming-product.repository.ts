export type CreateProductInput = {
  name: string;
  platform: string;
  costPrice: number;
  salePrice: number;
};

export type ProductSummary = {
  id: string;
  name: string;
  category: string;
  platform: string;
  costPrice: number;
  salePrice: number;
  isActive: boolean;
};

export abstract class GamingProductRepository {
  abstract findActiveById(id: string): Promise<ProductSummary | null>;

  abstract listGamingProducts(): Promise<ProductSummary[]>;

  abstract createGamingProduct(
    input: CreateProductInput,
  ): Promise<ProductSummary>;
}

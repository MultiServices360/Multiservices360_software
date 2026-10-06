import type { Customer } from './customer.entity';

export type CustomerSummary = {
  customer: Customer;
  purchasesCount: number;
};

export type CustomerPurchaseAggregate = {
  count: number;
  totalRevenue: number;
  lastSoldAt: Date | null;
};

export type CustomerPurchaseRecord = {
  saleId: string;
  claimId: string;
  soldAt: Date;
  totalRevenue: number;
  productName: string;
  gamingAccountId: string | null;
  pgsharpKey: string | null;
  deviceLabel: string | null;
};

export type CustomerActiveSlot = {
  deviceId: string;
  deviceLabel: string;
  gamingAccountId: string;
  pgsharpKey: string;
  accountEndDate: Date;
};

export type CustomerStats = {
  purchasesCount: number;
  totalSpentBs: number;
  lastPurchaseAt: Date | null;
  activeSlots: number;
};

export type CustomerListPageMeta = {
  total: number;
  page: number;
  pageSize: number;
};

export type CustomerProfile = {
  customer: Customer;
  stats: CustomerStats;
  recentPurchases: CustomerPurchaseRecord[];
  activeSlotList: CustomerActiveSlot[];
  soonestSlot: CustomerActiveSlot | null;
  slotsPage: CustomerListPageMeta;
  purchasesPage: CustomerListPageMeta;
};

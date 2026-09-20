export type PriceCorrectionStatus = 'PENDING' | 'APPLIED' | 'REJECTED';

export type PriceCorrectionRequest = {
  id: string;
  gamingDeviceId: string;
  gamingAccountId: string;
  saleId: string;
  pgsharpKey: string;
  deviceLabel: string;
  customerName: string | null;
  requestedByUsername: string;
  reviewedByUsername: string | null;
  currentPrice: number;
  proposedPrice: number;
  reason: string;
  reviewNote: string | null;
  status: PriceCorrectionStatus;
  createdAt: Date;
  reviewedAt: Date | null;
};

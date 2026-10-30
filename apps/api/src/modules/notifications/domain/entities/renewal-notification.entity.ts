import { NotificationStatus } from '@ms360/shared';

export interface RenewalNotificationProps {
  id: string;
  gamingDeviceId: string;
  gamingAccountId: string;
  recipientPhone: string;
  accountEndDate: Date;
  amountBs: number;
  messageContent: string;
  providerMsgId: string | null;
  status: NotificationStatus;
  errorMessage: string | null;
  sentAt: Date;
  deliveredAt: Date | null;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RenewalNotification {
  constructor(private props: RenewalNotificationProps) {}

  get id(): string {
    return this.props.id;
  }

  get gamingDeviceId(): string {
    return this.props.gamingDeviceId;
  }

  get gamingAccountId(): string {
    return this.props.gamingAccountId;
  }

  get recipientPhone(): string {
    return this.props.recipientPhone;
  }

  get accountEndDate(): Date {
    return this.props.accountEndDate;
  }

  get amountBs(): number {
    return this.props.amountBs;
  }

  get messageContent(): string {
    return this.props.messageContent;
  }

  get providerMsgId(): string | null {
    return this.props.providerMsgId;
  }

  get status(): NotificationStatus {
    return this.props.status;
  }

  get errorMessage(): string | null {
    return this.props.errorMessage;
  }

  get sentAt(): Date {
    return this.props.sentAt;
  }

  get deliveredAt(): Date | null {
    return this.props.deliveredAt;
  }

  get readAt(): Date | null {
    return this.props.readAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  markDelivered(at: Date = new Date()): void {
    this.props.status = 'DELIVERED';
    this.props.deliveredAt = at;
    this.props.updatedAt = new Date();
  }

  markRead(at: Date = new Date()): void {
    this.props.status = 'READ';
    this.props.readAt = at;
    this.props.updatedAt = new Date();
  }

  markFailed(error: string): void {
    this.props.status = 'FAILED';
    this.props.errorMessage = error;
    this.props.updatedAt = new Date();
  }

  static create(params: {
    id?: string;
    gamingDeviceId: string;
    gamingAccountId: string;
    recipientPhone: string;
    accountEndDate: Date;
    amountBs: number;
    messageContent: string;
    providerMsgId?: string | null;
    status?: NotificationStatus;
    errorMessage?: string | null;
  }): RenewalNotification {
    const now = new Date();
    return new RenewalNotification({
      id: params.id ?? '',
      gamingDeviceId: params.gamingDeviceId,
      gamingAccountId: params.gamingAccountId,
      recipientPhone: params.recipientPhone,
      accountEndDate: params.accountEndDate,
      amountBs: params.amountBs,
      messageContent: params.messageContent,
      providerMsgId: params.providerMsgId ?? null,
      status: params.status ?? 'SENT',
      errorMessage: params.errorMessage ?? null,
      sentAt: now,
      deliveredAt: null,
      readAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: RenewalNotificationProps): RenewalNotification {
    return new RenewalNotification(props);
  }
}

export interface CustomerProps {
  id: string;
  username: string | null;
  name: string;
  whatsapp: string | null;
  email: string | null;
  notes: string | null;
  advanceBalance: number;
  advanceUpdatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Customer {
  constructor(private readonly props: CustomerProps) {}

  get id(): string {
    return this.props.id;
  }

  get username(): string | null {
    return this.props.username;
  }

  get name(): string {
    return this.props.name;
  }

  get whatsapp(): string | null {
    return this.props.whatsapp;
  }

  get email(): string | null {
    return this.props.email;
  }

  get notes(): string | null {
    return this.props.notes;
  }

  get advanceBalance(): number {
    return this.props.advanceBalance;
  }

  get advanceUpdatedAt(): Date | null {
    return this.props.advanceUpdatedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /** Label used in conflict messages: usuario when present, else name. */
  get displayLabel(): string {
    return this.props.username ? `@${this.props.username}` : this.props.name;
  }

  get hasAdvance(): boolean {
    return this.props.advanceBalance > 0;
  }

  static reconstitute(props: CustomerProps): Customer {
    return new Customer(props);
  }
}

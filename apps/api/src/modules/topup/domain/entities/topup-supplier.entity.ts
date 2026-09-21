import type { TopUpSupplierKind } from '@ms360/shared';

export interface TopUpSupplierProps {
  id: string;
  name: string;
  kind: TopUpSupplierKind;
  regionCode: string | null;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class TopUpSupplier {
  constructor(private readonly props: TopUpSupplierProps) {}

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get kind(): TopUpSupplierKind {
    return this.props.kind;
  }

  get regionCode(): string | null {
    return this.props.regionCode;
  }

  get notes(): string | null {
    return this.props.notes;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  static reconstitute(props: TopUpSupplierProps): TopUpSupplier {
    return new TopUpSupplier(props);
  }
}

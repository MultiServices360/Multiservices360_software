import type { PlatformSupplierKind } from '@ms360/shared';

export interface PlatformSupplierProps {
  id: string;
  name: string;
  kind: PlatformSupplierKind;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class PlatformSupplier {
  private constructor(private readonly props: PlatformSupplierProps) {}

  static reconstitute(props: PlatformSupplierProps): PlatformSupplier {
    return new PlatformSupplier(props);
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get kind(): PlatformSupplierKind {
    return this.props.kind;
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
}

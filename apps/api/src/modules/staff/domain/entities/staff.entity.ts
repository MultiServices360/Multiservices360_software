import { USER_ROLES, type UserRole } from '@ms360/shared';

/**
 * Domain entity representing a staff member (User) in the system.
 * Mirrors the Prisma User model but is framework/ORM agnostic.
 */
export interface StaffProps {
  id: string;
  username: string;
  whatsapp: string;
  email: string;
  password: string | null;
  name: string;
  lastName: string | null;
  role: UserRole;
  profilePicture: string | null;
  country: string | null;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateStaffProps = Omit<
  StaffProps,
  'id' | 'createdAt' | 'updatedAt' | 'lastLoginAt' | 'isEmailVerified'
> & {
  password?: string | null;
  profilePicture?: string | null;
};

export class Staff {
  private constructor(private readonly props: StaffProps) {}

  /**
   * Creates a new Staff entity from admin-provided data.
   * Default role is OPERATOR, email is unverified, and password is null
   * until the staff member sets it via the verification link.
   */
  static create(props: CreateStaffProps, id: string): Staff {
    return new Staff({
      ...props,
      id,
      password: props.password ?? null,
      role: props.role ?? USER_ROLES.OPERATOR,
      isEmailVerified: false,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reconstitutes an existing Staff entity from persistence (Prisma/DB).
   */
  static reconstitute(props: StaffProps): Staff {
    return new Staff(props);
  }

  // * Getters

  get id(): string {
    return this.props.id;
  }

  get username(): string {
    return this.props.username;
  }

  get whatsapp(): string {
    return this.props.whatsapp;
  }

  get email(): string {
    return this.props.email;
  }

  get password(): string | null {
    return this.props.password;
  }

  get name(): string {
    return this.props.name;
  }

  get lastName(): string | null {
    return this.props.lastName;
  }

  get role(): UserRole {
    return this.props.role;
  }

  get profilePicture(): string | null {
    return this.props.profilePicture;
  }

  get country(): string | null {
    return this.props.country;
  }

  get isEmailVerified(): boolean {
    return this.props.isEmailVerified;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get lastLoginAt(): Date | null {
    return this.props.lastLoginAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // * Domain behavior

  /**
   * Updates mutable fields. Uniqueness of email/username/whatsapp must be
   * enforced in the application layer before calling this.
   */
  update(props: Partial<StaffProps>): void {
    if (props.username !== undefined) this.props.username = props.username;
    if (props.email !== undefined) this.props.email = props.email;
    if (props.name !== undefined) this.props.name = props.name;
    if (props.lastName !== undefined) this.props.lastName = props.lastName;
    if (props.whatsapp !== undefined) this.props.whatsapp = props.whatsapp;
    if (props.country !== undefined) this.props.country = props.country;
    if (props.profilePicture !== undefined)
      this.props.profilePicture = props.profilePicture;
    if (props.role !== undefined) this.props.role = props.role;
    if (props.isActive !== undefined) this.props.isActive = props.isActive;

    this.touch();
  }

  deactivate(): void {
    this.props.isActive = false;
    this.touch();
  }

  activate(): void {
    this.props.isActive = true;
    this.touch();
  }

  markEmailAsVerified(): void {
    this.props.isEmailVerified = true;
    this.touch();
  }

  setPassword(hashedPassword: string): void {
    this.props.password = hashedPassword;
    this.touch();
  }

  recordLogin(): void {
    this.props.lastLoginAt = new Date();
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }

  /**
   * Returns a plain object suitable for persistence or DTO mapping.
   */
  toPlainObject(): StaffProps {
    return { ...this.props };
  }
}

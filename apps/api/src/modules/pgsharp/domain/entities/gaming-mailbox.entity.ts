export type GamingMailbox = {
  id: string;
  email: string;
  /** Encrypted at rest — never expose decrypted in list APIs */
  passwordEncrypted: string;
  label: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export const DATABASE_PROVIDER = {
  POSTGRES: 'postgres',
  MYSQL: 'mysql',
  SQLITE: 'sqlite',
  MONGODB: 'mongodb',
} as const;

export type DatabaseProvider =
  (typeof DATABASE_PROVIDER)[keyof typeof DATABASE_PROVIDER];

export const DatabaseProviderList = Object.values(DATABASE_PROVIDER) as [
  DatabaseProvider,
  ...DatabaseProvider[],
];

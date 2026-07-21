export const NODE_ENVIRONMENT = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
  TEST: 'test',
} as const;

export type NodeEnvironment =
  (typeof NODE_ENVIRONMENT)[keyof typeof NODE_ENVIRONMENT];

export const NodeEnvironmentList = Object.values(NODE_ENVIRONMENT) as [
  NodeEnvironment,
  ...NodeEnvironment[],
];

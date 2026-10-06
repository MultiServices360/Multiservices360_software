export const customersKeys = {
  all: ['customers'] as const,
  list: (params?: unknown) => [...customersKeys.all, 'list', params] as const,
  profile: (id: string, params?: unknown) =>
    [...customersKeys.all, 'profile', id, params] as const,
};

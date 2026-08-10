import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createStaff,
  deactivateStaff,
  getStaff,
  listStaff,
  requestStaffPasswordReset,
  updateStaff,
  type ListStaffParams,
  type StaffMember,
} from '../api/staff-api';
import { staffKeys } from './staff-keys';

export function useStaffList(params: ListStaffParams, enabled = true) {
  return useQuery({
    queryKey: staffKeys.list(params),
    queryFn: () => listStaff(params),
    enabled,
  });
}

export function useStaff(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: staffKeys.detail(id ?? ''),
    queryFn: () => getStaff(id!),
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStaff,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: staffKeys.lists() });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Parameters<typeof updateStaff>[1] }) =>
      updateStaff(id, dto),
    onSuccess: async (member) => {
      queryClient.setQueryData(staffKeys.detail(member.id), member);
      await queryClient.invalidateQueries({ queryKey: staffKeys.lists() });
    },
  });
}

export function useDeactivateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateStaff,
    onSuccess: async (_void, id) => {
      await queryClient.invalidateQueries({ queryKey: staffKeys.lists() });
      await queryClient.invalidateQueries({ queryKey: staffKeys.detail(id) });
    },
  });
}

export function useRequestStaffPasswordReset() {
  return useMutation({
    mutationFn: requestStaffPasswordReset,
  });
}

export function patchStaffEmailVerified(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
) {
  queryClient.setQueriesData<{ items: StaffMember[]; total: number; page: number; pageSize: number }>(
    { queryKey: staffKeys.lists() },
    (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((m) =>
          m.id === userId ? { ...m, isEmailVerified: true } : m,
        ),
      };
    },
  );
  queryClient.setQueryData<StaffMember>(staffKeys.detail(userId), (prev) =>
    prev ? { ...prev, isEmailVerified: true } : prev,
  );
}

import {
  changePasswordSchema,
  loginStaffSchema,
  requestPasswordResetSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type ChangePasswordDto,
  type LoginStaffDto,
  type RequestPasswordResetDto,
  type ResendVerificationDto,
  type ResetPasswordDto,
  type VerifyEmailDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import type { AuthUser } from '../store/auth-store';

export async function loginStaff(dto: LoginStaffDto): Promise<void> {
  const parsed = loginStaffSchema.parse(dto);
  await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function fetchCurrentStaff(): Promise<AuthUser> {
  const me = await apiFetch<{ user: AuthUser }>('/auth/me');
  return me.user;
}

export async function logoutStaff(): Promise<void> {
  await apiFetch('/auth/logout', { method: 'POST' });
}

export async function verifyEmail(dto: VerifyEmailDto): Promise<void> {
  const parsed = verifyEmailSchema.parse(dto);
  await apiFetch('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function resendVerification(
  dto: ResendVerificationDto,
): Promise<void> {
  const parsed = resendVerificationSchema.parse(dto);
  await apiFetch('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function requestPasswordReset(
  dto: RequestPasswordResetDto,
): Promise<void> {
  const parsed = requestPasswordResetSchema.parse(dto);
  await apiFetch('/auth/request-password-reset', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function resetPassword(dto: ResetPasswordDto): Promise<void> {
  const parsed = resetPasswordSchema.parse(dto);
  await apiFetch('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function changePassword(dto: ChangePasswordDto): Promise<void> {
  const parsed = changePasswordSchema.parse(dto);
  await apiFetch('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

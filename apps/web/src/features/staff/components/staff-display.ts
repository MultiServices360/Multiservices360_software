import type { StaffMember } from '../api/staff-api';

export function fullName(member: StaffMember): string {
  return [member.name, member.lastName].filter(Boolean).join(' ').trim() || member.username;
}

export function roleLabel(role: string): string {
  if (role === 'ADMIN') return 'Super Admin';
  if (role === 'OPERATOR') return 'Operador';
  return role;
}

export function statusMeta(member: StaffMember): {
  badge: string;
  badgeClass: string;
  dotClass: string;
} {
  if (!member.isActive) {
    return {
      badge: 'Inactivo',
      badgeClass: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
      dotClass: 'bg-zinc-400',
    };
  }
  if (!member.isEmailVerified) {
    return {
      badge: 'Mail pendiente',
      badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
      dotClass: 'bg-amber-400',
    };
  }
  const last = member.lastLoginAt ? new Date(member.lastLoginAt).getTime() : 0;
  const online = last > 0 && Date.now() - last < 15 * 60 * 1000;
  if (online) {
    return {
      badge: 'En línea',
      badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
      dotClass: 'bg-emerald-500',
    };
  }
  return {
    badge: 'Activo',
    badgeClass: 'bg-brand-soft text-brand',
    dotClass: 'bg-brand',
  };
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatRelative(value: string | null | undefined): string {
  if (!value) return 'Nunca';
  const ms = Date.now() - new Date(value).getTime();
  if (ms < 0) return formatDateTime(value);
  const mins = Math.floor(ms / 60_000);
  if (mins < 1) return 'Hace un momento';
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `Hace ${days} d`;
  return formatDateTime(value);
}

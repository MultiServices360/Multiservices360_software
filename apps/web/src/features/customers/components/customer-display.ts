export function customerHandle(username: string | null): string {
  return username ? `@${username}` : 'Sin usuario';
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function purchasesLabel(count: number): string {
  return count === 1 ? '1 compra' : `${count} compras`;
}

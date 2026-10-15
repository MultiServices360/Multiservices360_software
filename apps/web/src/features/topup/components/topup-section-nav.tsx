import { Link, NavLink } from 'react-router-dom';

const SALES_LINKS = [
  { to: '/app/topups', label: 'Pedidos', end: true },
  { to: '/app/topups/nueva', label: 'Nueva venta', end: false },
] as const;

const PRICE_LINKS = [
  { to: '/app/topups/skus', label: 'Catálogo', end: false },
  { to: '/app/topups/proveedores', label: 'Proveedores', end: false },
  { to: '/app/topups/ofertas', label: 'Ofertas', end: false },
  { to: '/app/topups/comparar', label: 'Comparar', end: false },
] as const;

export function TopUpSectionNav({ mode }: { mode: 'sales' | 'prices' }) {
  const links = mode === 'sales' ? SALES_LINKS : PRICE_LINKS;
  return (
    <nav aria-label="Top-Ups" className="flex min-w-0 flex-wrap gap-1.5">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            [
              'rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition',
              isActive
                ? 'bg-brand text-white'
                : 'border border-border bg-surface text-fg-muted hover:text-fg',
            ].join(' ')
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function TopUpBackToOrders() {
  return (
    <Link
      to="/app/topups"
      className="text-sm font-medium text-brand hover:opacity-80"
    >
      ← Volver a pedidos
    </Link>
  );
}

export function TopUpPricesNote() {
  return (
    <p className="text-sm text-fg-muted">
      Lo que te cobra cada tienda. Sirve para la próxima vez. No hace falta
      para anotar una venta.
    </p>
  );
}

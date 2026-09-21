import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/app/topups', label: 'Pedidos', end: true },
  { to: '/app/topups/nueva', label: 'Nueva venta', end: false },
  { to: '/app/topups/comparar', label: 'Comparar', end: false },
  { to: '/app/topups/skus', label: 'Catálogo', end: false },
  { to: '/app/topups/proveedores', label: 'Proveedores', end: false },
  { to: '/app/topups/ofertas', label: 'Ofertas', end: false },
] as const;

export function TopUpSectionNav() {
  return (
    <nav
      aria-label="Top-Ups"
      className="flex min-w-0 flex-wrap gap-1.5"
    >
      {LINKS.map((link) => (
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

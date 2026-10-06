import { NavLink } from 'react-router-dom';

import { platformBase, type PlatformRouteMenu } from '../lib/platform-menu';

export function PlatformSectionNav({ menu }: { menu: PlatformRouteMenu }) {
  const base = platformBase(menu);
  const links = [
    { to: base, label: 'Pedidos', end: true },
    { to: `${base}/nueva`, label: 'Nueva venta', end: false },
    { to: `${base}/catalogo`, label: 'Catálogo', end: false },
  ] as const;

  return (
    <nav aria-label="Plataformas" className="flex min-w-0 flex-wrap gap-1.5">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            [
              'rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-150',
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

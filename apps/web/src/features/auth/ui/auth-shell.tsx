import type { ReactNode } from 'react';
import logoUrl from '../../../assets/brand/ms360_logo.png';

export interface AuthShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle = 'Panel de Control & Gestión Operativa',
  children,
}: AuthShellProps) {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-surface-2 px-4 py-12">
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/2 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-soft/20 blur-3xl"
        aria-hidden
      />

      {/* Main card */}
      <div className="w-full max-w-[420px] rounded-2xl border border-border/80 bg-surface/90 p-6 shadow-xl shadow-black/5 backdrop-blur-md sm:p-8">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-black shadow-md ring-1 ring-black/10">
            <img
              src={logoUrl}
              alt="MultiServices360"
              className="h-full w-full scale-[1.08] object-cover"
            />
          </div>

          <div className="mt-4">
            <p className="font-display text-lg font-bold tracking-wide text-brand uppercase">
              MultiServices360
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-fg">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1.5 text-xs text-fg-muted">{subtitle}</p>
            ) : null}
          </div>
        </div>

        {/* Content / Form */}
        <div className="mt-6">{children}</div>

        {/* Footer Security Badge */}
        <div className="mt-8 border-t border-border/60 pt-4 text-center">
          <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-fg-muted/80">
            <svg
              className="h-3.5 w-3.5 text-brand"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>Acceso Seguro • MultiServices360 Platform</span>
          </p>
        </div>
      </div>
    </main>
  );
}

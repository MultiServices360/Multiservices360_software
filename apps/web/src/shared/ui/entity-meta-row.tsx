import type { ReactNode } from 'react';

type EntityMetaRowProps = {
  label: string;
  children: ReactNode;
};

/** Label/value row for entity cards (Staff grid / PGSharp grid). Always min-w-0 + break-all. */
export function EntityMetaRow({ label, children }: EntityMetaRowProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
      <dt className="shrink-0 text-[11px] font-medium tracking-wide text-fg-muted uppercase sm:text-[12px] sm:font-normal sm:normal-case sm:tracking-normal">
        {label}
      </dt>
      <dd className="min-w-0 max-w-full break-all text-[13px] font-medium text-fg sm:text-right [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

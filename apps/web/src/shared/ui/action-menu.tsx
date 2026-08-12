import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { IconButton } from './icon-button';

export type ActionMenuItem = {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger' | 'amber' | 'muted';
  icon?: ReactNode;
};

function IconMore({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="19" r="1.75" />
    </svg>
  );
}

const toneClass: Record<NonNullable<ActionMenuItem['tone']>, string> = {
  default: 'text-fg hover:bg-brand-soft/50',
  danger: 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40',
  amber:
    'text-amber-800 hover:bg-amber-50 dark:text-amber-200 dark:hover:bg-amber-950/40',
  muted: 'cursor-not-allowed text-zinc-400',
};

type ActionMenuProps = {
  items: ActionMenuItem[];
  label?: string;
  align?: 'start' | 'end';
  className?: string;
};

export function ActionMenu({
  items,
  label = 'Más acciones',
  align = 'end',
  className = '',
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) {
      //? Estimate menu height: each item ~38px + padding; open upward if not enough room below
      const estimatedHeight = items.length * 38 + 12;
      setOpenUp(window.innerHeight - rect.bottom < estimatedHeight);
    }
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, items.length]);

  return (
    <div className={['relative', className].filter(Boolean).join(' ')} ref={rootRef}>
      <IconButton
        label={label}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <IconMore className="h-4 w-4" />
      </IconButton>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className={[
            'absolute z-50 min-w-42 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-[0_12px_32px_rgba(40,10,10,0.12)]',
            align === 'end' ? 'right-0' : 'left-0',
            openUp ? 'bottom-full mb-1' : 'top-full mt-1',
          ].join(' ')}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={[
                'flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium transition',
                toneClass[item.tone ?? (item.disabled ? 'muted' : 'default')],
              ].join(' ')}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onSelect();
              }}
            >
              {item.icon ? (
                <span className="shrink-0 [&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
              ) : null}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

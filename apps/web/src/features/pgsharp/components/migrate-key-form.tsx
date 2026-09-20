import { FormEvent } from 'react';

import { Button, inputBaseClass } from '../../../shared/ui';
import type { GamingMailbox } from '../api/pgsharp-api';

export const NEW_MAILBOX_OPTION = '__new__';

type MigrateKeyFormProps = {
  newKey: string;
  mailboxChoice: string;
  mailboxes: GamingMailbox[];
  mailboxesLoading: boolean;
  newEmail: string;
  newPassword: string;
  newStart: string;
  newEnd: string;
  newCostUsd: string;
  newRate: string;
  newCost: string;
  saving: boolean;
  onNewKeyChange: (value: string) => void;
  onMailboxChoiceChange: (value: string) => void;
  onNewEmailChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onNewStartChange: (value: string) => void;
  onNewEndChange: (value: string) => void;
  onNewCostUsdChange: (value: string) => void;
  onNewRateChange: (value: string) => void;
  onNewCostChange: (value: string) => void;
  onCostManualEdit: () => void;
  onCostAutoEdit: () => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
};

export function MigrateKeyForm({
  newKey,
  mailboxChoice,
  mailboxes,
  mailboxesLoading,
  newEmail,
  newPassword,
  newStart,
  newEnd,
  newCostUsd,
  newRate,
  newCost,
  saving,
  onNewKeyChange,
  onMailboxChoiceChange,
  onNewEmailChange,
  onNewPasswordChange,
  onNewStartChange,
  onNewEndChange,
  onNewCostUsdChange,
  onNewRateChange,
  onNewCostChange,
  onCostManualEdit,
  onCostAutoEdit,
  onSubmit,
  onCancel,
}: MigrateKeyFormProps) {
  const isNewMailbox = mailboxChoice === NEW_MAILBOX_OPTION;
  const fieldClass = [inputBaseClass, 'h-10 px-3'].join(' ');

  return (
    <form
      className="w-full min-w-0 space-y-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6"
      onSubmit={onSubmit}
    >
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">Nueva KEY</span>
        <input
          className={[fieldClass, 'font-mono text-xs'].join(' ')}
          value={newKey}
          onChange={(e) => onNewKeyChange(e.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">Cuenta Gmail</span>
        <select
          className={fieldClass}
          value={mailboxChoice}
          onChange={(e) => onMailboxChoiceChange(e.target.value)}
          disabled={mailboxesLoading}
        >
          {mailboxes
            .filter((mailbox) => mailbox.isActive)
            .map((mailbox) => (
              <option key={mailbox.id} value={mailbox.id}>
                {mailbox.label
                  ? `${mailbox.label} (${mailbox.email})`
                  : mailbox.email}
              </option>
            ))}
          <option value={NEW_MAILBOX_OPTION}>Nueva cuenta Gmail…</option>
        </select>
      </label>
      {isNewMailbox ? (
        <>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg">Gmail</span>
            <input
              type="email"
              className={fieldClass}
              value={newEmail}
              onChange={(e) => onNewEmailChange(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg">Contraseña de Gmail</span>
            <input
              type="password"
              className={fieldClass}
              value={newPassword}
              onChange={(e) => onNewPasswordChange(e.target.value)}
              required
            />
          </label>
        </>
      ) : null}
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">Inicio</span>
        <input
          type="date"
          className={fieldClass}
          value={newStart}
          onChange={(e) => onNewStartChange(e.target.value)}
          required
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">Fin</span>
        <input
          type="date"
          className={fieldClass}
          value={newEnd}
          onChange={(e) => onNewEndChange(e.target.value)}
          required
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">Costo USD</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className={fieldClass}
            value={newCostUsd}
            onChange={(e) => {
              onCostAutoEdit();
              onNewCostUsdChange(e.target.value);
            }}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">Tasa Bs/USD</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className={fieldClass}
            value={newRate}
            onChange={(e) => {
              onCostAutoEdit();
              onNewRateChange(e.target.value);
            }}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">Costo Bs</span>
          <input
            type="number"
            step="0.01"
            min="0"
            className={fieldClass}
            value={newCost}
            onChange={(e) => {
              onCostManualEdit();
              onNewCostChange(e.target.value);
            }}
            required
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" disabled={saving}>
          {saving ? 'Migrando…' : 'Crear KEY y migrar'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

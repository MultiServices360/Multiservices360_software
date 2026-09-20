import { FormEvent, useEffect, useState } from 'react';
import { GAMING_BILLING_CYCLES, type GamingBillingCycle } from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import { TextField } from '../../../shared/ui/text-field';
import type { GamingAccount } from '../api/pgsharp-api';
import {
  useGamingMailboxes,
  useUpdateGamingAccount,
} from '../hooks/use-pgsharp-queries';

type EditAccountDialogProps = {
  account: GamingAccount | null;
  open: boolean;
  onClose: () => void;
};

const NEW_MAILBOX = '__new__';

export function EditAccountDialog({
  account,
  open,
  onClose,
}: EditAccountDialogProps) {
  const updateMutation = useUpdateGamingAccount();
  const { data: mailboxes = [] } = useGamingMailboxes();

  const [mailboxChoice, setMailboxChoice] = useState(NEW_MAILBOX);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupLabel, setGroupLabel] = useState('');
  const [billingCycle, setBillingCycle] = useState<GamingBillingCycle>(
    GAMING_BILLING_CYCLES.MONTHLY,
  );
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (account) {
      const matchMailbox = mailboxes.find((m) => m.email === account.email);
      if (matchMailbox) {
        setMailboxChoice(matchMailbox.id);
      } else {
        setMailboxChoice(NEW_MAILBOX);
      }
      setEmail(account.email);
      setPassword('');
      setGroupLabel(account.groupLabel ?? '');
      setBillingCycle(account.billingCycle);
      setStartDate(
        account.accountStartDate
          ? new Date(account.accountStartDate).toISOString().slice(0, 10)
          : '',
      );
      setEndDate(
        account.accountEndDate
          ? new Date(account.accountEndDate).toISOString().slice(0, 10)
          : '',
      );
      setCostPrice(String(account.costPrice ?? ''));
      setNotes(account.notes ?? '');
      setIsActive(account.isActive);
      setError(null);
    }
  }, [account, mailboxes]);

  if (!open || !account) return null;

  const isNewMailbox = mailboxChoice === NEW_MAILBOX;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!account) return;
    setError(null);
    try {
      const parsedStart = startDate ? new Date(startDate) : undefined;
      const parsedEnd = endDate ? new Date(endDate) : undefined;

      await updateMutation.mutateAsync({
        id: account.id,
        dto: {
          mailboxId: isNewMailbox ? undefined : mailboxChoice,
          email: isNewMailbox ? email : undefined,
          password: isNewMailbox && password.trim() ? password : undefined,
          groupLabel: groupLabel.trim() || undefined,
          billingCycle,
          accountStartDate: parsedStart,
          accountEndDate: parsedEnd,
          costPrice: costPrice ? Number(costPrice) : undefined,
          notes: notes.trim() || undefined,
          isActive,
        },
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar la cuenta'));
    }
  }

  function handleClose() {
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-account-title"
      onClick={handleClose}
    >
      <div
        className="w-full min-w-0 max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="edit-account-title"
          className="font-display text-lg font-semibold text-fg"
        >
          Editar KEY / Cuenta
        </h2>
        <p className="mt-1 text-sm text-fg-muted font-mono break-all">
          {account.pgsharpKey}
        </p>

        <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
          <div className="space-y-1">
            <label className="text-xs font-medium text-fg">
              Cuenta Gmail vinculada
            </label>
            <select
              value={mailboxChoice}
              onChange={(e) => {
                const val = e.target.value;
                setMailboxChoice(val);
                if (val !== NEW_MAILBOX) {
                  const m = mailboxes.find((x) => x.id === val);
                  if (m) setEmail(m.email);
                }
              }}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus:border-brand focus:outline-hidden"
            >
              <option value={NEW_MAILBOX}>+ Ingresar correo manual</option>
              {mailboxes
                .filter((m) => m.isActive || m.id === mailboxChoice)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.email} {m.label ? `(${m.label})` : ''}
                    {!m.isActive ? ' (inactivo)' : ''}
                  </option>
                ))}
            </select>
          </div>

          {isNewMailbox ? (
            <>
              <TextField
                label="Correo Gmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="off"
              />
              <TextField
                label="Nueva Contraseña Gmail (dejar en blanco para mantener)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Opcional"
                autoComplete="new-password"
              />
            </>
          ) : null}

          <TextField
            label="Grupo / Etiqueta"
            type="text"
            value={groupLabel}
            onChange={(e) => setGroupLabel(e.target.value)}
            placeholder="Ej. Grupo 1"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-fg">
                Ciclo de facturación
              </label>
              <select
                value={billingCycle}
                onChange={(e) =>
                  setBillingCycle(e.target.value as GamingBillingCycle)
                }
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus:border-brand focus:outline-hidden"
              >
                <option value={GAMING_BILLING_CYCLES.MONTHLY}>Mensual</option>
                <option value={GAMING_BILLING_CYCLES.QUARTERLY}>
                  Trimestral
                </option>
              </select>
            </div>

            <TextField
              label="Costo Base (Bs)"
              type="number"
              step="0.01"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              label="Fecha Inicio"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <TextField
              label="Fecha Fin / Vencimiento"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          <TextField
            label="Notas"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observaciones de la KEY"
          />

          <label className="flex items-center gap-2 text-sm text-fg pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
            />
            <span>Cuenta activa</span>
          </label>

          {error ? <p className="text-sm text-brand">{error}</p> : null}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Guardando…' : 'Guardar cambios'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

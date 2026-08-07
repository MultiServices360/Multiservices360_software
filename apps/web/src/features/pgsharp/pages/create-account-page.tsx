import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ZodError } from 'zod';
import { addCalendarMonth } from '@ms360/shared';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { createGamingAccount } from '../api/pgsharp-api';

export function CreateAccountPage() {
  const navigate = useNavigate();
  const [pgsharpKey, setPgsharpKey] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupLabel, setGroupLabel] = useState('');
  const [maxDevices, setMaxDevices] = useState('3');
  const [costPrice, setCostPrice] = useState('66');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!startDate) return;
    const start = new Date(startDate);
    if (Number.isNaN(start.getTime())) return;
    setEndDate(addCalendarMonth(start).toISOString().slice(0, 10));
  }, [startDate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const account = await createGamingAccount({
        pgsharpKey,
        email,
        password,
        groupLabel: groupLabel || undefined,
        maxDevices: Number(maxDevices),
        costPrice: Number(costPrice),
        accountStartDate: new Date(startDate),
        accountEndDate: new Date(endDate),
        notes: notes || undefined,
        platform: 'pgsharp',
      });
      navigate(`/app/pgsharp/${account.id}`);
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(
          err instanceof Error ? err.message : 'No se pudo crear la cuenta',
        );
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link className="text-sm underline" to="/app/pgsharp">
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Nueva KEY PGSharp
        </h1>
        <p className="text-sm text-slate-600">
          La KEY es la identidad. Costo típico ~66 Bs · 3 slots.
        </p>
      </div>

      <form
        className="space-y-3 rounded border border-slate-200 bg-white p-4"
        onSubmit={(e) => void onSubmit(e)}
      >
        {(
          [
            ['pgsharpKey', 'Key PGSharp', pgsharpKey, setPgsharpKey, 'text'],
            ['email', 'Gmail', email, setEmail, 'email'],
            ['password', 'Password Gmail', password, setPassword, 'password'],
            ['groupLabel', 'Grupo (opcional)', groupLabel, setGroupLabel, 'text'],
            ['maxDevices', 'Máx. dispositivos', maxDevices, setMaxDevices, 'number'],
            ['costPrice', 'Costo KEY (Bs)', costPrice, setCostPrice, 'number'],
            ['startDate', 'Inicio', startDate, setStartDate, 'date'],
            ['endDate', 'Fin (+1 mes sugerido)', endDate, setEndDate, 'date'],
          ] as const
        ).map(([key, label, value, setter, type]) => (
          <label key={key} className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">{label}</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type={type}
              value={value}
              onChange={(e) => setter(e.target.value)}
              required={key !== 'groupLabel'}
            />
          </label>
        ))}

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Notas</span>
          <textarea
            className="w-full rounded border border-slate-300 px-3 py-2"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Crear KEY y slots'}
        </button>
      </form>
    </div>
  );
}

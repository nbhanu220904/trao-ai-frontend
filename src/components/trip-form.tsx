'use client';

import { useState } from 'react';
import type { BudgetTier, Trip } from '@/lib/types';
import { createTrip } from '@/lib/api';

const defaultInterests = ['Food', 'Culture', 'Adventure', 'Shopping', 'Relaxation', 'Nightlife'];

interface TripFormProps {
  token: string;
  onCreated(trip: Trip): void;
}

export function TripForm({ token, onCreated }: TripFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    destination: '',
    durationDays: 5,
    budgetTier: 'Medium' as BudgetTier,
    travelMonth: 'June',
    interests: ['Food', 'Culture'],
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { trip } = await createTrip(token, {
        destination: form.destination,
        durationDays: form.durationDays,
        budgetTier: form.budgetTier,
        interests: form.interests,
        travelMonth: form.travelMonth,
      });
      onCreated(trip);
      setSuccess('Trip generated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Trip generation failed');
    } finally {
      setLoading(false);
    }
  }

  function toggleInterest(interest: string) {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest],
    }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-sm">
      <div>
        <h2 className="text-2xl font-black text-white">Generate a new trip</h2>
        <p className="text-sm text-slate-400">Create a structured itinerary with budget estimates, hotel suggestions, and a packing checklist.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Destination">
          <input value={form.destination} onChange={(e) => setForm((prev) => ({ ...prev, destination: e.target.value }))} required className={inputClass} placeholder="Tokyo" />
        </Field>
        <Field label="Travel month">
          <input value={form.travelMonth} onChange={(e) => setForm((prev) => ({ ...prev, travelMonth: e.target.value }))} className={inputClass} placeholder="September" />
        </Field>
        <Field label="Number of days">
          <input type="number" min={1} max={30} value={form.durationDays} onChange={(e) => setForm((prev) => ({ ...prev, durationDays: Number(e.target.value) }))} className={inputClass} />
        </Field>
        <Field label="Budget tier">
          <select value={form.budgetTier} onChange={(e) => setForm((prev) => ({ ...prev, budgetTier: e.target.value as BudgetTier }))} className={inputClass}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </Field>
      </div>

      <div>
        <p className="mb-3 text-sm font-medium text-slate-200">Interests</p>
        <div className="flex flex-wrap gap-2">
          {defaultInterests.map((interest) => {
            const active = form.interests.includes(interest);
            return (
              <button type="button" key={interest} onClick={() => toggleInterest(interest)} className={`rounded-full px-4 py-2 text-sm transition ${active ? 'bg-cyan-400 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}>
                {interest}
              </button>
            );
          })}
        </div>
      </div>

      {error ? <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
      {success ? <p className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</p> : null}

      <button disabled={loading} className="w-full rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70">
        {loading ? 'Generating...' : 'Generate itinerary'}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2 text-sm text-slate-200">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

const inputClass = 'w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20';

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  addActivity,
  deleteTrip,
  fetchTrips,
  regenerateDay,
  removeActivity,
  togglePackingItem,
  updateTrip,
} from '@/lib/api';
import type { Trip } from '@/lib/types';
import { TripForm } from './trip-form';

export function DashboardClient() {
  const router = useRouter();
  const [token, setToken] = useState(() => (typeof window === 'undefined' ? '' : window.localStorage.getItem('token') || ''));
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [regeneratePrompt, setRegeneratePrompt] = useState('Swap Day 2 to be more outdoor focused.');
  const [activityDraft, setActivityDraft] = useState({ dayNumber: 1, title: '', description: '', estimatedCostUSD: 0 });

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }
  }, [router, token]);

  const loadTrips = useCallback(async (activeToken: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTrips(activeToken);
      setTrips(data.trips);
      setSelectedTripId((prev) => prev || data.trips[0]?._id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trips');
      if ((err as Error & { status?: number }).status === 401 || /access denied|invalid or expired/i.test(err instanceof Error ? err.message : '')) {
        window.localStorage.removeItem('token');
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!token) return;
    loadTrips(token);
  }, [token, loadTrips]);

  const selectedTrip = useMemo(() => trips.find((trip) => trip._id === selectedTripId) || trips[0] || null, [trips, selectedTripId]);

  async function refreshTrip(result: Trip) {
    setTrips((prev) => prev.map((trip) => (trip._id === result._id ? result : trip)));
    setSelectedTripId(result._id);
  }

  async function handleTogglePacking(itemId: string) {
    if (!token || !selectedTrip) return;
    setBusy(true);
    try {
      const { trip } = await togglePackingItem(token, selectedTrip._id, itemId);
      refreshTrip(trip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update packing list');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddActivity(dayNumber: number) {
    if (!token || !selectedTrip || !activityDraft.title.trim()) return;
    setBusy(true);
    try {
      const { trip } = await addActivity(token, selectedTrip._id, dayNumber, {
        title: activityDraft.title,
        description: activityDraft.description,
        estimatedCostUSD: activityDraft.estimatedCostUSD,
        timeOfDay: 'Afternoon',
      });
      refreshTrip(trip);
      setActivityDraft({ dayNumber, title: '', description: '', estimatedCostUSD: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add activity');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveActivity(dayNumber: number, activityId: string) {
    if (!token || !selectedTrip) return;
    setBusy(true);
    try {
      const { trip } = await removeActivity(token, selectedTrip._id, dayNumber, activityId);
      refreshTrip(trip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove activity');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegenerateDay(dayNumber: number) {
    if (!token || !selectedTrip || !regeneratePrompt.trim()) return;
    setBusy(true);
    try {
      const { trip } = await regenerateDay(token, selectedTrip._id, dayNumber, regeneratePrompt);
      refreshTrip(trip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to regenerate day');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveHotels(nextHotels: Trip['hotels']) {
    if (!token || !selectedTrip) return;
    setBusy(true);
    try {
      const { trip } = await updateTrip(token, selectedTrip._id, { hotels: nextHotels });
      refreshTrip(trip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update hotels');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTrip(tripId: string) {
    if (!token) return;
    setBusy(true);
    try {
      await deleteTrip(token, tripId);
      const nextTrips = trips.filter((trip) => trip._id !== tripId);
      setTrips(nextTrips);
      setSelectedTripId(nextTrips[0]?._id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete trip');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <CenteredState title="Loading secure user vault" subtitle="Fetching your trips and account state..." />;
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <TripForm token={token} onCreated={(trip) => {
          setTrips((prev) => [trip, ...prev]);
          setSelectedTripId(trip._id);
        }} />
        <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          <SectionTitle title="Why the custom feature exists" subtitle="Weather-aware packing reduces one of the most annoying trip-planning failure modes: forgetting the right gear for the forecast and itinerary." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Metric label="Authenticated users" value="1 account = 1 data silo" />
            <Metric label="Budget model" value="Realistic per-tier costs" />
            <Metric label="Editing" value="Add, delete, regenerate" />
            <Metric label="Packing" value="Interactive checklist" />
          </div>
          <p className="text-sm leading-7 text-slate-300">The app keeps every mutation scoped to the signed-in user through bearer-token authorization and userId checks in the API. Trips, packing items, and day edits never cross account boundaries.</p>
        </aside>
      </div>

      {error ? <div className="mb-6 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <aside className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Trips</p>
              <h2 className="text-2xl font-black text-white">Your dashboard</h2>
            </div>
            <button onClick={() => loadTrips(token)} className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10">
              Refresh
            </button>
          </div>
          {trips.length === 0 ? (
            <EmptyState title="No trips yet" description="Create your first itinerary on the right. The API will store it under your account and return a fully structured trip." />
          ) : (
            <div className="space-y-3">
              {trips.map((trip) => (
                <button key={trip._id} onClick={() => setSelectedTripId(trip._id)} className={`w-full rounded-2xl border p-4 text-left transition ${selectedTrip?._id === trip._id ? 'border-cyan-400/40 bg-cyan-400/10' : 'border-white/10 bg-slate-950/40 hover:bg-white/5'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{trip.destination}</h3>
                      <p className="text-sm text-slate-400">{trip.durationDays} days · {trip.budgetTier}</p>
                    </div>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">${trip.estimatedBudget.total}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>

        <section className="space-y-6">
          {selectedTrip ? (
            <>
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Active itinerary</p>
                      <h2 className="text-3xl font-black text-white">{selectedTrip.destination}</h2>
                      <p className="mt-2 text-sm text-slate-400">{selectedTrip.durationDays} days · {selectedTrip.budgetTier} budget · {selectedTrip.interests.join(', ')}</p>
                    </div>
                    <button onClick={() => handleDeleteTrip(selectedTrip._id)} className="rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400">
                      Delete trip
                    </button>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Flights" value={selectedTrip.estimatedBudget.flights} />
                    <StatCard label="Accommodation" value={selectedTrip.estimatedBudget.accommodation} />
                    <StatCard label="Food" value={selectedTrip.estimatedBudget.food} />
                    <StatCard label="Total" value={selectedTrip.estimatedBudget.total} highlighted />
                  </div>

                  <div className="mt-6 space-y-4">
                    {selectedTrip.itinerary.map((day) => (
                      <article key={day.dayNumber} className="rounded-3xl border border-white/10 bg-slate-950/50 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300">Day {day.dayNumber}</p>
                            <h3 className="text-xl font-semibold text-white">{day.summary || 'Planned day'}</h3>
                          </div>
                          <button onClick={() => handleRegenerateDay(day.dayNumber)} disabled={busy} className="rounded-full border border-cyan-400/20 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/10 disabled:opacity-60">
                            Regenerate this day
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {day.activities.map((activity) => (
                            <div key={activity._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-white">{activity.title}</p>
                                  <p className="mt-1 text-sm leading-6 text-slate-400">{activity.description}</p>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-300">
                                  <span className="rounded-full bg-white/5 px-3 py-1">{activity.timeOfDay}</span>
                                  <span className="rounded-full bg-white/5 px-3 py-1">${activity.estimatedCostUSD}</span>
                                  <button onClick={() => handleRemoveActivity(day.dayNumber, activity._id)} className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-200 transition hover:bg-rose-500/25">
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 grid gap-3 lg:grid-cols-[120px_1fr_1fr_120px]">
                          <input type="number" min={1} value={activityDraft.dayNumber === day.dayNumber ? activityDraft.dayNumber : day.dayNumber} onChange={(e) => setActivityDraft((prev) => ({ ...prev, dayNumber: Number(e.target.value) }))} className={inputClass} />
                          <input value={activityDraft.dayNumber === day.dayNumber ? activityDraft.title : ''} onFocus={() => setActivityDraft((prev) => ({ ...prev, dayNumber: day.dayNumber }))} onChange={(e) => setActivityDraft((prev) => ({ ...prev, title: e.target.value }))} placeholder="Add activity title" className={inputClass} />
                          <input value={activityDraft.dayNumber === day.dayNumber ? activityDraft.description : ''} onFocus={() => setActivityDraft((prev) => ({ ...prev, dayNumber: day.dayNumber }))} onChange={(e) => setActivityDraft((prev) => ({ ...prev, description: e.target.value }))} placeholder="Optional description" className={inputClass} />
                          <button onClick={() => handleAddActivity(day.dayNumber)} disabled={busy} className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60">
                            Add
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <SectionTitle title="Hotels" subtitle="Recommended options are stored with the trip and can be edited in place." />
                    <div className="space-y-3">
                      {selectedTrip.hotels.map((hotel) => (
                        <div key={hotel._id} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-white">{hotel.name}</p>
                              <p className="text-sm text-slate-400">{hotel.tier} · ${hotel.estimatedCostNightUSD}/night</p>
                              <p className="mt-1 text-xs text-slate-500">{hotel.notes}</p>
                            </div>
                            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{hotel.rating}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => handleSaveHotels(selectedTrip.hotels)} className="mt-4 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
                      Save hotel list
                    </button>
                  </div>

                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <SectionTitle title="Weather-aware packing assistant" subtitle="Checklist items are interactive and stored per user trip." />
                    <div className="space-y-3">
                      {selectedTrip.packingList.map((item) => (
                        <button key={item._id} onClick={() => handleTogglePacking(item._id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${item.isPacked ? 'border-emerald-400/20 bg-emerald-400/10' : 'border-white/10 bg-slate-950/50 hover:bg-white/5'}`}>
                          <span className={`h-5 w-5 rounded-full border ${item.isPacked ? 'border-emerald-300 bg-emerald-400' : 'border-slate-500'}`} />
                          <div className="flex-1">
                            <p className={`text-sm ${item.isPacked ? 'text-slate-400 line-through' : 'text-white'}`}>{item.item}</p>
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.category}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <SectionTitle title="Regeneration prompt" subtitle="Use targeted instructions to modify a specific day without rebuilding the whole trip." />
                    <textarea value={regeneratePrompt} onChange={(e) => setRegeneratePrompt(e.target.value)} rows={5} className={`${inputClass} min-h-[120px]`} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-10 backdrop-blur-sm">
              <EmptyState title="No active trip selected" description="Create a new itinerary or pick one from the trip list to inspect days, hotels, costs, and packing items." />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-400">{subtitle}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
      <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function StatCard({ label, value, highlighted = false }: { label: string; value: number; highlighted?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${highlighted ? 'border-cyan-400/30 bg-cyan-400/10' : 'border-white/10 bg-slate-950/50'}`}>
      <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-white">${value}</p>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-white/5 text-2xl">✈</div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">{description}</p>
    </div>
  );
}

function CenteredState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center backdrop-blur-sm">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-cyan-400/10 text-2xl text-cyan-200">⌛</div>
        <h1 className="text-2xl font-black text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
      </div>
    </div>
  );
}

const inputClass = 'w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20';

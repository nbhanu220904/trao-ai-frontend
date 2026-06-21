import type { AuthResponse, BudgetTier, Trip, UserSummary } from './types';

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

async function request<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    cache: 'no-store',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed') as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  return data as T;
}

export async function registerUser(payload: { name: string; email: string; password: string }) {
  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: { email: string; password: string }) {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(token: string) {
  return request<{ user: UserSummary }>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchTrips(token: string) {
  return request<{ trips: Trip[] }>('/api/trips', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function createTrip(token: string, payload: {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  travelMonth?: string;
}) {
  return request<{ trip: Trip }>('/api/trips', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function updateTrip(token: string, tripId: string, payload: Partial<Trip>) {
  return request<{ trip: Trip }>(`/api/trips/${tripId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function addActivity(token: string, tripId: string, dayNumber: number, payload: {
  title: string;
  description?: string;
  estimatedCostUSD?: number;
  timeOfDay?: 'Morning' | 'Afternoon' | 'Evening';
}) {
  return request<{ trip: Trip }>(`/api/trips/${tripId}/days/${dayNumber}/activities`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function removeActivity(token: string, tripId: string, dayNumber: number, activityId: string) {
  return request<{ trip: Trip }>(`/api/trips/${tripId}/days/${dayNumber}/activities/${activityId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function regenerateDay(token: string, tripId: string, dayNumber: number, prompt: string) {
  return request<{ trip: Trip }>(`/api/trips/${tripId}/days/${dayNumber}/regenerate`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ prompt }),
  });
}

export async function togglePackingItem(token: string, tripId: string, itemId: string) {
  return request<{ trip: Trip }>(`/api/trips/${tripId}/packing/${itemId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function deleteTrip(token: string, tripId: string) {
  const response = await fetch(`${baseUrl}/api/trips/${tripId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok && response.status !== 204) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Delete failed');
  }
}

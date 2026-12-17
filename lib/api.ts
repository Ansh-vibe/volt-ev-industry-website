import type { AuthResponse, BookingStatus, EvModel, ModelPage, TestRideBooking } from './types';

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message); this.name = 'ApiError'; }
}
export const UNAUTHORIZED_EVENT = 'evride:unauthorized';

export function getApiBaseUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return process.env.NODE_ENV !== 'production' ? 'http://localhost:4000' : null;
}

export async function apiRequest<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) throw new ApiError(0, 'API_NOT_CONFIGURED', 'The API is not configured. Set NEXT_PUBLIC_API_URL.');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { method: options.method ?? 'GET', headers, cache: 'no-store', body: options.body === undefined ? undefined : JSON.stringify(options.body) });
  } catch { throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the API. Check your connection and try again.'); }
  if (response.status === 204) return undefined as T;
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const envelope = (payload ?? {}) as { error?: { code?: string; message?: string } };
    if (response.status === 401 && options.token && typeof window !== 'undefined') window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(response.status, envelope.error?.code ?? 'HTTP_ERROR', envelope.error?.message ?? `Request failed (${response.status})`);
  }
  return payload as T;
}

export const register = (name: string, email: string, password: string) =>
  apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: { name, email, password } });
export const login = (email: string, password: string) =>
  apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } });

export function listModels(params: Record<string, string | number | undefined> = {}, admin = false, token?: string): Promise<ModelPage> {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  return apiRequest<ModelPage>(`${admin ? '/api/admin/models' : '/api/models'}${q.toString() ? `?${q}` : ''}`, { token });
}
export async function getModel(id: string): Promise<EvModel> {
  return (await apiRequest<{ model: EvModel }>(`/api/models/${encodeURIComponent(id)}`)).model;
}
export type ModelInput = Omit<EvModel, 'id' | 'createdAt' | 'updatedAt'>;
export async function createModel(input: ModelInput, token: string): Promise<EvModel> {
  return (await apiRequest<{ model: EvModel }>('/api/models', { method: 'POST', body: input, token })).model;
}
export async function updateModel(id: string, input: ModelInput, token: string): Promise<EvModel> {
  return (await apiRequest<{ model: EvModel }>(`/api/models/${encodeURIComponent(id)}`, { method: 'PUT', body: input, token })).model;
}
export const deleteModel = (id: string, token: string) => apiRequest<void>(`/api/models/${encodeURIComponent(id)}`, { method: 'DELETE', token });

export async function bookTestRide(modelId: string, body: { rideDate: string; timeSlot: string; city: string; phone: string }, token: string): Promise<TestRideBooking> {
  return (await apiRequest<{ booking: TestRideBooking }>(`/api/models/${encodeURIComponent(modelId)}/test-ride`, { method: 'POST', body, token })).booking;
}
export async function listMyBookings(token: string): Promise<TestRideBooking[]> {
  return (await apiRequest<{ data: TestRideBooking[] }>('/api/bookings/me', { token })).data;
}
export async function cancelBooking(id: string, token: string): Promise<TestRideBooking> {
  return (await apiRequest<{ booking: TestRideBooking }>(`/api/bookings/${encodeURIComponent(id)}/cancel`, { method: 'POST', token })).booking;
}
export async function listAllBookings(token: string, status?: string): Promise<TestRideBooking[]> {
  return (await apiRequest<{ data: TestRideBooking[] }>(`/api/admin/bookings${status ? `?status=${status}` : ''}`, { token })).data;
}
export async function updateBookingStatus(id: string, status: BookingStatus, token: string): Promise<TestRideBooking> {
  return (await apiRequest<{ booking: TestRideBooking }>(`/api/admin/bookings/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status }, token })).booking;
}

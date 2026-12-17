export type UserRole = 'USER' | 'ADMIN';
export type ModelCategory = 'SCOOTER' | 'MOTORCYCLE' | 'MOPED';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export const TIME_SLOTS = ['09:00', '11:00', '13:00', '15:00', '17:00'] as const;

export interface SessionUser { id: string; name: string; email: string; role: UserRole; createdAt?: string }
export interface AuthResponse { user: SessionUser; accessToken: string }

export interface EvModel {
  id: string; code: string; name: string; category: ModelCategory; tagline: string; description: string;
  imageUrl: string; priceInr: string; weightLbs: number; topSpeedMph: number; rangeMiles: number;
  torqueNm: number; slopePercent: number; brakes: string; batteryKwh: string; chargeHours: string;
  isActive: boolean; createdAt: string; updatedAt: string;
}
export interface ModelPage { data: EvModel[]; page: number; pageSize: number; total: number; totalPages: number }

export interface TestRideBooking {
  id: string; status: BookingStatus; rideDate: string; timeSlot: string; city: string; phone: string; createdAt: string;
  model: { id: string; code: string; name: string; imageUrl: string; priceInr: string };
  user?: { id: string; name: string; email: string };
}

export function formatInr(value: string | number): string {
  const num = typeof value === 'string' ? Number(value) : value;
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

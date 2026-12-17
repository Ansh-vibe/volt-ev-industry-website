export type RuleFailure = 'PAST_DATE' | 'TOO_FAR_AHEAD' | 'INVALID_DATE' | 'ALREADY_BOOKED' | 'NOT_OWNER' | 'ALREADY_CANCELLED' | 'ALREADY_COMPLETED' | 'RIDE_PASSED';
export type RuleResult = { ok: true } | { ok: false; code: RuleFailure; message: string };

export function parseRideDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (date.getUTCFullYear() !== Number(match[1]) || date.getUTCMonth() !== Number(match[2]) - 1 || date.getUTCDate() !== Number(match[3])) return null;
  return date;
}

export function startOfUtcDay(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function checkTestRideRules(input: { rideDate: string; now: Date; hasActiveBookingSameDay: boolean }): RuleResult {
  const date = parseRideDate(input.rideDate);
  if (!date) return { ok: false, code: 'INVALID_DATE', message: 'rideDate must be a valid YYYY-MM-DD date' };
  const today = startOfUtcDay(input.now);
  if (date < today) return { ok: false, code: 'PAST_DATE', message: 'Test ride date cannot be in the past' };
  const maxDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
  if (date > maxDate) return { ok: false, code: 'TOO_FAR_AHEAD', message: 'Test rides can be booked up to 90 days ahead' };
  if (input.hasActiveBookingSameDay) return { ok: false, code: 'ALREADY_BOOKED', message: 'You already have an active test ride for this model on that day' };
  return { ok: true };
}

export function checkCancelRules(input: { status: string; bookingUserId: string; requesterId: string; rideDate: Date; now: Date }): RuleResult {
  if (input.bookingUserId !== input.requesterId) return { ok: false, code: 'NOT_OWNER', message: 'You can only cancel your own bookings' };
  if (input.status === 'CANCELLED') return { ok: false, code: 'ALREADY_CANCELLED', message: 'This booking is already cancelled' };
  if (input.status === 'COMPLETED') return { ok: false, code: 'ALREADY_COMPLETED', message: 'A completed test ride cannot be cancelled' };
  if (input.rideDate < startOfUtcDay(input.now)) return { ok: false, code: 'RIDE_PASSED', message: 'A past test ride cannot be cancelled' };
  return { ok: true };
}

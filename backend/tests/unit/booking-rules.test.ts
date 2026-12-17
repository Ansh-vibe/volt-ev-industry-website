import { describe, expect, it } from 'vitest';
import { checkCancelRules, checkTestRideRules, parseRideDate } from '../../src/services/booking-rules.js';
import { modelInputSchema, registerSchema, testRideSchema } from '../../src/schemas/schemas.js';
import { loadEnv } from '../../src/config/env.js';

const now = new Date('2026-12-16T10:00:00Z');

describe('test ride rules', () => {
  it('accepts today and future dates within 90 days', () => {
    expect(checkTestRideRules({ rideDate: '2026-12-16', now, hasActiveBookingSameDay: false }).ok).toBe(true);
    expect(checkTestRideRules({ rideDate: '2027-03-16', now, hasActiveBookingSameDay: false }).ok).toBe(true);
  });
  it('rejects past dates', () => {
    const r = checkTestRideRules({ rideDate: '2026-12-15', now, hasActiveBookingSameDay: false });
    expect(r).toMatchObject({ ok: false, code: 'PAST_DATE' });
  });
  it('rejects dates more than 90 days ahead', () => {
    expect(checkTestRideRules({ rideDate: '2027-06-01', now, hasActiveBookingSameDay: false })).toMatchObject({ ok: false, code: 'TOO_FAR_AHEAD' });
  });
  it('rejects a second active booking for same model/day', () => {
    expect(checkTestRideRules({ rideDate: '2026-12-20', now, hasActiveBookingSameDay: true })).toMatchObject({ ok: false, code: 'ALREADY_BOOKED' });
  });
  it('rejects invalid calendar dates', () => {
    expect(parseRideDate('2026-02-30')).toBeNull();
    expect(checkTestRideRules({ rideDate: '20-12-2026', now, hasActiveBookingSameDay: false })).toMatchObject({ ok: false, code: 'INVALID_DATE' });
  });
});

describe('cancel rules', () => {
  const base = { status: 'PENDING', bookingUserId: 'u1', requesterId: 'u1', rideDate: new Date('2026-12-20T00:00:00Z'), now };
  it('allows owner to cancel upcoming booking', () => expect(checkCancelRules(base).ok).toBe(true));
  it('blocks non-owner', () => expect(checkCancelRules({ ...base, requesterId: 'u2' })).toMatchObject({ code: 'NOT_OWNER' }));
  it('blocks double cancel and completed', () => {
    expect(checkCancelRules({ ...base, status: 'CANCELLED' })).toMatchObject({ code: 'ALREADY_CANCELLED' });
    expect(checkCancelRules({ ...base, status: 'COMPLETED' })).toMatchObject({ code: 'ALREADY_COMPLETED' });
  });
});

describe('validation schemas', () => {
  it('registration strips role self-assignment', () => {
    const parsed = registerSchema.parse({ name: 'Ansh', email: 'a@b.com', password: 'password123', role: 'ADMIN' });
    expect(parsed).not.toHaveProperty('role');
  });
  it('rejects bad time slot and phone', () => {
    expect(() => testRideSchema.parse({ rideDate: '2026-12-20', timeSlot: '10:00', city: 'Kanpur', phone: 'abc' })).toThrow();
  });
  it('validates model input and rejects negative price', () => {
    const good = { code: 'VOLT-01', name: 'Volt One', category: 'SCOOTER', tagline: 'Sleek', description: 'A sleek electric scooter', imageUrl: '/images/hero-scooter.jpg', priceInr: '149999', weightLbs: 105, topSpeedMph: 26, rangeMiles: 38, torqueNm: 89, slopePercent: 22, brakes: '2x Hydraulic Disc', batteryKwh: '2.4', chargeHours: '3.5' };
    expect(modelInputSchema.parse(good).priceInr).toBe('149999');
    expect(() => modelInputSchema.parse({ ...good, priceInr: '-5' })).toThrow();
    expect(() => modelInputSchema.parse({ ...good, code: 'volt one' })).toThrow();
  });
});

describe('env', () => {
  it('requires postgres DATABASE_URL and long JWT secret, rejects wildcard CORS', () => {
    const valid = { DATABASE_URL: 'postgresql://u:p@localhost:5432/db', JWT_SECRET: 'x'.repeat(32), CORS_ORIGINS: 'http://localhost:3000' };
    expect(loadEnv(valid).CORS_ORIGINS).toEqual(['http://localhost:3000']);
    expect(() => loadEnv({ ...valid, DATABASE_URL: 'mysql://x' })).toThrow();
    expect(() => loadEnv({ ...valid, JWT_SECRET: 'short' })).toThrow();
    expect(() => loadEnv({ ...valid, CORS_ORIGINS: '*' })).toThrow();
  });
});

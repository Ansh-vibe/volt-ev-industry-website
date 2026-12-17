import { z } from 'zod';

export const TIME_SLOTS = ['09:00', '11:00', '13:00', '15:00', '17:00'] as const;
export const CATEGORIES = ['SCOOTER', 'MOTORCYCLE', 'MOPED'] as const;
export const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(100),
});
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(100) });

const decimalString = z.union([z.string(), z.number()]).transform((v) => String(v))
  .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), 'Must be a non-negative amount with up to 2 decimals');

export const modelInputSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[A-Z0-9-]+$/, 'Code must be uppercase letters, numbers and hyphens'),
  name: z.string().trim().min(2).max(120),
  category: z.enum(CATEGORIES),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().min(1).max(500),
  priceInr: decimalString,
  weightLbs: z.coerce.number().int().min(1).max(2000),
  topSpeedMph: z.coerce.number().int().min(1).max(300),
  rangeMiles: z.coerce.number().int().min(1).max(1000),
  torqueNm: z.coerce.number().int().min(1).max(1000),
  slopePercent: z.coerce.number().int().min(0).max(100),
  brakes: z.string().trim().min(2).max(80),
  batteryKwh: decimalString,
  chargeHours: decimalString,
  isActive: z.boolean().optional().default(true),
});
export type ModelInput = z.infer<typeof modelInputSchema>;

export const modelSearchSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORIES).optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minRange: z.coerce.number().int().positive().optional(),
  sort: z.enum(['priceInr', 'rangeMiles', 'topSpeedMph', 'name']).optional().default('priceInr'),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(12),
});

export const testRideSchema = z.object({
  rideDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'rideDate must be YYYY-MM-DD'),
  timeSlot: z.enum(TIME_SLOTS),
  city: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[+0-9][0-9\s-]{7,19}$/, 'Enter a valid phone number'),
});

export const bookingStatusSchema = z.object({ status: z.enum(BOOKING_STATUSES) });
export const idParamSchema = z.object({ id: z.string().uuid() });

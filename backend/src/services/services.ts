import type { EvModel, TestRideBooking, User } from '@prisma/client';
import { getEnv } from '../config/env.js';
import type { ModelInput } from '../schemas/schemas.js';
import { AppError, DECOY_HASH, hashPassword, normalizeEmail, prisma, signAccessToken, verifyPassword } from '../utils/core.js';
import { checkCancelRules, checkTestRideRules, parseRideDate } from './booking-rules.js';

export function toUserDto(u: Pick<User, 'id' | 'name' | 'email' | 'role' | 'createdAt'>) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt.toISOString() };
}
export function toModelDto(m: EvModel) {
  return { ...m, priceInr: m.priceInr.toFixed(2), batteryKwh: m.batteryKwh.toFixed(2), chargeHours: m.chargeHours.toFixed(2), createdAt: m.createdAt.toISOString(), updatedAt: m.updatedAt.toISOString() };
}
type BookingWithModel = TestRideBooking & { model: EvModel; user?: Pick<User, 'id' | 'name' | 'email'> };
export function toBookingDto(b: BookingWithModel) {
  return {
    id: b.id, status: b.status, rideDate: b.rideDate.toISOString().slice(0, 10), timeSlot: b.timeSlot,
    city: b.city, phone: b.phone, createdAt: b.createdAt.toISOString(),
    model: { id: b.model.id, code: b.model.code, name: b.model.name, imageUrl: b.model.imageUrl, priceInr: b.model.priceInr.toFixed(2) },
    ...(b.user ? { user: b.user } : {}),
  };
}

function authResponse(user: User) {
  const env = getEnv();
  return { user: toUserDto(user), accessToken: signAccessToken(user.id, env.JWT_SECRET, env.JWT_EXPIRES_IN) };
}

export async function register(name: string, email: string, password: string) {
  const normalized = normalizeEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
  const user = await prisma.user.create({ data: { name: name.trim(), email: normalized, passwordHash: await hashPassword(password) } });
  return authResponse(user);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
  const ok = await verifyPassword(password, user?.passwordHash ?? DECOY_HASH);
  if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  return authResponse(user);
}

export async function searchModels(params: { q?: string; category?: string; maxPrice?: number; minRange?: number; sort: string; order: 'asc' | 'desc'; page: number; pageSize: number }, includeInactive = false) {
  const where = {
    ...(includeInactive ? {} : { isActive: true }),
    ...(params.category ? { category: params.category as EvModel['category'] } : {}),
    ...(params.maxPrice ? { priceInr: { lte: params.maxPrice } } : {}),
    ...(params.minRange ? { rangeMiles: { gte: params.minRange } } : {}),
    ...(params.q ? { OR: [{ name: { contains: params.q, mode: 'insensitive' as const } }, { code: { contains: params.q, mode: 'insensitive' as const } }, { tagline: { contains: params.q, mode: 'insensitive' as const } }] } : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.evModel.count({ where }),
    prisma.evModel.findMany({ where, orderBy: { [params.sort]: params.order }, skip: (params.page - 1) * params.pageSize, take: params.pageSize }),
  ]);
  return { data: rows.map(toModelDto), page: params.page, pageSize: params.pageSize, total, totalPages: Math.max(1, Math.ceil(total / params.pageSize)) };
}

export async function getModel(id: string) {
  const model = await prisma.evModel.findUnique({ where: { id } });
  if (!model || !model.isActive) throw new AppError(404, 'MODEL_NOT_FOUND', 'Model not found');
  return toModelDto(model);
}

export async function createModel(input: ModelInput) {
  const clash = await prisma.evModel.findUnique({ where: { code: input.code } });
  if (clash) throw new AppError(409, 'CODE_TAKEN', 'A model with this code already exists');
  return toModelDto(await prisma.evModel.create({ data: input }));
}

export async function updateModel(id: string, input: ModelInput) {
  const clash = await prisma.evModel.findFirst({ where: { code: input.code, NOT: { id } } });
  if (clash) throw new AppError(409, 'CODE_TAKEN', 'A model with this code already exists');
  return toModelDto(await prisma.evModel.update({ where: { id }, data: input }));
}

export async function deleteModel(id: string) {
  const count = await prisma.testRideBooking.count({ where: { modelId: id } });
  if (count > 0) throw new AppError(409, 'MODEL_HAS_BOOKINGS', 'This model has test-ride bookings and cannot be deleted. Deactivate it instead.');
  await prisma.evModel.delete({ where: { id } });
}

export async function bookTestRide(input: { userId: string; modelId: string; rideDate: string; timeSlot: string; city: string; phone: string; now: Date }) {
  const date = parseRideDate(input.rideDate);
  const booking = await prisma.$transaction(async (tx) => {
    // Locking the model row serializes bookings for it, so the one-active-per-day check cannot race.
    await tx.$queryRaw`SELECT id FROM "EvModel" WHERE id = ${input.modelId}::uuid FOR UPDATE`;
    const model = await tx.evModel.findUnique({ where: { id: input.modelId } });
    if (!model || !model.isActive) throw new AppError(404, 'MODEL_NOT_FOUND', 'Model not found');
    const existing = date ? await tx.testRideBooking.findFirst({
      where: { userId: input.userId, modelId: input.modelId, rideDate: date, status: { in: ['PENDING', 'CONFIRMED'] } },
    }) : null;
    const rule = checkTestRideRules({ rideDate: input.rideDate, now: input.now, hasActiveBookingSameDay: Boolean(existing) });
    if (!rule.ok) throw new AppError(rule.code === 'ALREADY_BOOKED' ? 409 : 400, rule.code, rule.message);
    return tx.testRideBooking.create({
      data: { userId: input.userId, modelId: input.modelId, rideDate: date as Date, timeSlot: input.timeSlot, city: input.city, phone: input.phone },
      include: { model: true },
    });
  });
  return toBookingDto(booking);
}

export async function listMyBookings(userId: string) {
  const rows = await prisma.testRideBooking.findMany({ where: { userId }, include: { model: true }, orderBy: [{ rideDate: 'desc' }, { createdAt: 'desc' }] });
  return rows.map(toBookingDto);
}

export async function cancelBooking(input: { userId: string; bookingId: string; now: Date }) {
  const booking = await prisma.testRideBooking.findUnique({ where: { id: input.bookingId }, include: { model: true } });
  if (!booking) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  const rule = checkCancelRules({ status: booking.status, bookingUserId: booking.userId, requesterId: input.userId, rideDate: booking.rideDate, now: input.now });
  if (!rule.ok) throw new AppError(rule.code === 'NOT_OWNER' ? 403 : 409, rule.code, rule.message);
  const updated = await prisma.testRideBooking.update({ where: { id: booking.id }, data: { status: 'CANCELLED' }, include: { model: true } });
  return toBookingDto(updated);
}

export async function listAllBookings(status?: string) {
  const rows = await prisma.testRideBooking.findMany({
    where: status ? { status: status as TestRideBooking['status'] } : {},
    include: { model: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: [{ rideDate: 'asc' }, { createdAt: 'desc' }], take: 200,
  });
  return rows.map(toBookingDto);
}

export async function updateBookingStatus(id: string, status: TestRideBooking['status']) {
  const updated = await prisma.testRideBooking.update({ where: { id }, data: { status }, include: { model: true, user: { select: { id: true, name: true, email: true } } } });
  return toBookingDto(updated);
}

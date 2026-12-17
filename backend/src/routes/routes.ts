import { Router } from 'express';
import { currentUser, requireAdmin, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error-handler.js';
import { bookingStatusSchema, idParamSchema, loginSchema, modelInputSchema, modelSearchSchema, registerSchema, testRideSchema } from '../schemas/schemas.js';
import * as svc from '../services/services.js';
import { prisma } from '../utils/core.js';

export const healthRoutes = Router();
healthRoutes.get('/health', (_req, res) => res.json({ status: 'ok' }));
healthRoutes.get('/ready', asyncHandler(async (_req, res) => { await prisma.$queryRaw`SELECT 1`; res.json({ status: 'ready' }); }));

export const authRoutes = Router();
authRoutes.post('/register', asyncHandler(async (req, res) => { const b = registerSchema.parse(req.body); res.status(201).json(await svc.register(b.name, b.email, b.password)); }));
authRoutes.post('/login', asyncHandler(async (req, res) => { const b = loginSchema.parse(req.body); res.json(await svc.login(b.email, b.password)); }));
authRoutes.get('/me', requireAuth, (req, res) => res.json({ user: currentUser(res) }));

export const modelRoutes = Router();
modelRoutes.get('/', asyncHandler(async (req, res) => res.json(await svc.searchModels(modelSearchSchema.parse(req.query)))));
modelRoutes.get('/:id', asyncHandler(async (req, res) => res.json({ model: await svc.getModel(idParamSchema.parse(req.params).id) })));
modelRoutes.post('/', requireAuth, requireAdmin, asyncHandler(async (req, res) => res.status(201).json({ model: await svc.createModel(modelInputSchema.parse(req.body)) })));
modelRoutes.put('/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => res.json({ model: await svc.updateModel(idParamSchema.parse(req.params).id, modelInputSchema.parse(req.body)) })));
modelRoutes.delete('/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => { await svc.deleteModel(idParamSchema.parse(req.params).id); res.status(204).send(); }));
modelRoutes.post('/:id/test-ride', requireAuth, asyncHandler(async (req, res) => {
  const b = testRideSchema.parse(req.body);
  const booking = await svc.bookTestRide({ userId: currentUser(res).id, modelId: idParamSchema.parse(req.params).id, ...b, now: new Date() });
  res.status(201).json({ booking });
}));

export const bookingRoutes = Router();
bookingRoutes.get('/me', requireAuth, asyncHandler(async (_req, res) => res.json({ data: await svc.listMyBookings(currentUser(res).id) })));
bookingRoutes.post('/:id/cancel', requireAuth, asyncHandler(async (req, res) => res.json({ booking: await svc.cancelBooking({ userId: currentUser(res).id, bookingId: idParamSchema.parse(req.params).id, now: new Date() }) })));

export const adminRoutes = Router();
adminRoutes.use(requireAuth, requireAdmin);
adminRoutes.get('/models', asyncHandler(async (req, res) => res.json(await svc.searchModels(modelSearchSchema.parse(req.query), true))));
adminRoutes.get('/bookings', asyncHandler(async (req, res) => res.json({ data: await svc.listAllBookings(typeof req.query.status === 'string' ? req.query.status : undefined) })));
adminRoutes.patch('/bookings/:id/status', asyncHandler(async (req, res) => res.json({ booking: await svc.updateBookingStatus(idParamSchema.parse(req.params).id, bookingStatusSchema.parse(req.body).status) })));

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const models = [
  { code: 'VOLT-01', name: 'Volt One', category: 'SCOOTER' as const, tagline: 'Simple and sleek design with users in mind.', description: 'The Volt One is our flagship fat-tyre electric scooter: 105 lbs, 26 mph top speed, 38 miles of range, 89 Nm of torque and dual hydraulic disc brakes for confident city riding.', imageUrl: '/images/hero-scooter.jpg', priceInr: '149999', weightLbs: 105, topSpeedMph: 26, rangeMiles: 38, torqueNm: 89, slopePercent: 22, brakes: '2x Hydraulic Disc Brakes', batteryKwh: '2.4', chargeHours: '3.5' },
  { code: 'VOLT-X', name: 'Volt X', category: 'MOTORCYCLE' as const, tagline: 'Street torque, silent launch.', description: 'A naked electric motorcycle with instant torque, a 92-mile range and fast charging for riders who want more than a commute.', imageUrl: '/images/bike-1.jpg', priceInr: '289999', weightLbs: 310, topSpeedMph: 74, rangeMiles: 92, torqueNm: 160, slopePercent: 35, brakes: 'Dual Disc with ABS', batteryKwh: '7.2', chargeHours: '1.8' },
  { code: 'VOLT-CITY', name: 'Volt City', category: 'MOPED' as const, tagline: 'Your daily city loop, electrified.', description: 'A light, friendly moped for short city hops with a removable battery you can charge at home or at your desk.', imageUrl: '/images/bike-2.jpg', priceInr: '89999', weightLbs: 132, topSpeedMph: 31, rangeMiles: 46, torqueNm: 65, slopePercent: 18, brakes: 'Front Disc, Rear Drum', batteryKwh: '1.8', chargeHours: '2.5' },
  { code: 'VOLT-GT', name: 'Volt GT', category: 'MOTORCYCLE' as const, tagline: 'Tour further. Charge faster.', description: 'Our long-range grand tourer: 140 miles per charge, DC fast charging and all-day comfort for weekend escapes.', imageUrl: '/images/bike-3.jpg', priceInr: '449999', weightLbs: 385, topSpeedMph: 96, rangeMiles: 140, torqueNm: 210, slopePercent: 40, brakes: 'Dual Disc with Cornering ABS', batteryKwh: '12.5', chargeHours: '1.2' },
];

async function main() {
  for (const model of models) {
    await prisma.evModel.upsert({ where: { code: model.code }, update: model, create: model });
  }
  console.log(`[seed] ${models.length} EV models upserted`);

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) { console.log('[seed] ADMIN_EMAIL/ADMIN_PASSWORD not set; no admin created'); return; }
  if (!email || !password || password.length < 10) throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD (min 10 chars) to provision an admin.');
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({ where: { email }, update: { role: 'ADMIN', passwordHash }, create: { name: 'Admin', email, passwordHash, role: 'ADMIN' } });
  console.log(`[seed] admin provisioned: ${email}`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

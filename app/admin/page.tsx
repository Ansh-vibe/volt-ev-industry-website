'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useSession } from '@/components/session';
import { createModel, deleteModel, listAllBookings, listModels, updateBookingStatus, updateModel, type ModelInput } from '@/lib/api';
import { formatInr, type BookingStatus, type EvModel, type TestRideBooking } from '@/lib/types';

const EMPTY: ModelInput = {
  code: '', name: '', category: 'SCOOTER', tagline: '', description: '', imageUrl: '/images/hero-scooter.jpg',
  priceInr: '', weightLbs: 105, topSpeedMph: 26, rangeMiles: 38, torqueNm: 89, slopePercent: 22,
  brakes: '2x Hydraulic Disc Brakes', batteryKwh: '2.4', chargeHours: '3.5', isActive: true,
};

export default function AdminPage() {
  const { session, ready } = useSession();
  const [models, setModels] = useState<EvModel[]>([]);
  const [bookings, setBookings] = useState<TestRideBooking[]>([]);
  const [form, setForm] = useState<ModelInput>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const token = session?.token;
  const isAdmin = session?.user.role === 'ADMIN';

  async function refresh() {
    if (!token) return;
    const [m, b] = await Promise.all([listModels({ pageSize: 50 }, true, token), listAllBookings(token)]);
    setModels(m.data); setBookings(b);
  }
  useEffect(() => { if (!isAdmin || !token) return; let live = true; Promise.all([listModels({ pageSize: 50 }, true, token), listAllBookings(token)]).then(([m, b]) => { if (live) { setModels(m.data); setBookings(b); } }).catch((e: Error) => { if (live) setError(e.message); }); return () => { live = false; }; }, [isAdmin, token]);

  if (ready && !session) return <section className="mx-auto max-w-3xl px-5 py-20 text-center"><h1 className="text-4xl font-extrabold">Admin</h1><p className="mt-4 text-muted">Please <Link href="/login" className="font-bold underline">log in</Link>.</p></section>;
  if (ready && session && !isAdmin) return <section className="mx-auto max-w-3xl px-5 py-20 text-center"><h1 className="text-4xl font-extrabold">Access denied</h1><p className="mt-4 text-muted">Administrator access required.</p></section>;

  const input = 'mt-1 w-full border border-line px-3 py-2.5 text-sm outline-none focus:border-ink';
  const field = (label: string, key: keyof ModelInput, type = 'text') => (
    <label className="text-xs font-bold tracking-wider uppercase">{label}
      <input type={type} value={String(form[key] ?? '')} onChange={(e) => setForm({ ...form, [key]: type === 'number' ? Number(e.target.value) : e.target.value })} className={input} required />
    </label>
  );

  async function submit(e: FormEvent) {
    e.preventDefault(); if (!token) return; setError(''); setMessage('');
    try {
      if (editingId) await updateModel(editingId, form, token); else await createModel(form, token);
      setForm(EMPTY); setEditingId(null); setMessage(editingId ? 'Model updated.' : 'Model created.');
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Save failed'); }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-10">
      <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">Admin console</p>
      <h1 className="mt-2 text-5xl font-extrabold tracking-tight">Manage Volt EV</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[['Models', models.length], ['Active models', models.filter((m) => m.isActive).length], ['Test ride bookings', bookings.length]].map(([label, value]) => (
          <div key={label} className="border border-line p-6"><p className="text-3xl font-extrabold">{value}</p><p className="mt-1 text-xs font-bold tracking-wider text-muted uppercase">{label}</p></div>
        ))}
      </div>
      {error && <p role="alert" className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-6 border border-line bg-neutral-50 p-4 text-sm">{message}</p>}

      <h2 className="mt-12 text-2xl font-extrabold">{editingId ? 'Edit model' : 'Create model'}</h2>
      <form onSubmit={submit} className="mt-5 grid gap-4 border border-line p-6 md:grid-cols-3">
        {field('Code', 'code')}{field('Name', 'name')}
        <label className="text-xs font-bold tracking-wider uppercase">Category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ModelInput['category'] })} className={input}>
            <option value="SCOOTER">Scooter</option><option value="MOTORCYCLE">Motorcycle</option><option value="MOPED">Moped</option>
          </select>
        </label>
        {field('Tagline', 'tagline')}{field('Image URL', 'imageUrl')}{field('Price INR', 'priceInr')}
        {field('Weight lbs', 'weightLbs', 'number')}{field('Top speed mph', 'topSpeedMph', 'number')}{field('Range miles', 'rangeMiles', 'number')}
        {field('Torque Nm', 'torqueNm', 'number')}{field('Slope %', 'slopePercent', 'number')}{field('Brakes', 'brakes')}
        {field('Battery kWh', 'batteryKwh')}{field('Charge hours', 'chargeHours')}
        <label className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
        </label>
        <label className="text-xs font-bold tracking-wider uppercase md:col-span-3">Description
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} rows={3} required />
        </label>
        <div className="flex gap-3 md:col-span-3">
          <button className="bg-ink px-6 py-3 text-sm font-bold tracking-wider text-white uppercase hover:bg-neutral-700">{editingId ? 'Save changes' : 'Create model'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); }} className="border border-ink px-6 py-3 text-sm font-bold tracking-wider uppercase">Cancel edit</button>}
        </div>
      </form>

      <h2 className="mt-12 text-2xl font-extrabold">Models</h2>
      <div className="mt-5 overflow-x-auto border border-line">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-neutral-50 text-xs tracking-wider uppercase"><tr><th className="p-4">Model</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Range</th><th className="p-4">Active</th><th className="p-4">Actions</th></tr></thead>
          <tbody>
            {models.map((m) => (
              <tr key={m.id} className="border-t border-line">
                <td className="p-4 font-bold">{m.name} <span className="font-normal text-muted">({m.code})</span></td>
                <td className="p-4">{m.category}</td><td className="p-4">{formatInr(m.priceInr)}</td><td className="p-4">{m.rangeMiles} mi</td><td className="p-4">{m.isActive ? 'Yes' : 'No'}</td>
                <td className="p-4"><div className="flex gap-2">
                  <button onClick={() => { setEditingId(m.id); setForm({ code: m.code, name: m.name, category: m.category, tagline: m.tagline, description: m.description, imageUrl: m.imageUrl, priceInr: m.priceInr, weightLbs: m.weightLbs, topSpeedMph: m.topSpeedMph, rangeMiles: m.rangeMiles, torqueNm: m.torqueNm, slopePercent: m.slopePercent, brakes: m.brakes, batteryKwh: m.batteryKwh, chargeHours: m.chargeHours, isActive: m.isActive }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="border border-ink px-3 py-1.5 text-xs font-bold uppercase">Edit</button>
                  <button onClick={async () => { if (!token || !confirm(`Delete ${m.name}?`)) return; try { await deleteModel(m.id, token); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : 'Delete failed'); } }} className="bg-red-600 px-3 py-1.5 text-xs font-bold text-white uppercase">Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-extrabold">Test ride bookings</h2>
      <div className="mt-5 overflow-x-auto border border-line">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-neutral-50 text-xs tracking-wider uppercase"><tr><th className="p-4">Customer</th><th className="p-4">Model</th><th className="p-4">When</th><th className="p-4">City / Phone</th><th className="p-4">Status</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t border-line">
                <td className="p-4"><strong>{b.user?.name}</strong><br /><span className="text-muted">{b.user?.email}</span></td>
                <td className="p-4">{b.model.name}</td>
                <td className="p-4">{b.rideDate} {b.timeSlot}</td>
                <td className="p-4">{b.city}<br /><span className="text-muted">{b.phone}</span></td>
                <td className="p-4">
                  <select value={b.status} onChange={async (e) => { if (!token) return; try { const u = await updateBookingStatus(b.id, e.target.value as BookingStatus, token); setBookings((rows) => rows.map((r) => r.id === b.id ? u : r)); } catch (err) { setError(err instanceof Error ? err.message : 'Update failed'); } }} className="border border-line px-2 py-1.5 text-sm">
                    <option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">No bookings yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

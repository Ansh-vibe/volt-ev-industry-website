'use client';
import Image from 'next/image';
import Link from 'next/link';
import { use, useEffect, useState, type FormEvent } from 'react';
import { SpecCard } from '@/components/chrome';
import { useSession } from '@/components/session';
import { bookTestRide, getModel } from '@/lib/api';
import { formatInr, TIME_SLOTS, type EvModel } from '@/lib/types';

export default function ModelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { session, ready } = useSession();
  const [model, setModel] = useState<EvModel | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ rideDate: '', timeSlot: '11:00', city: '', phone: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { getModel(id).then(setModel).catch((e: Error) => setError(e.message)); }, [id]);
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setBusy(true); setMessage('');
    try {
      const booking = await bookTestRide(id, form, session.token);
      setMessage(`Test ride booked for ${booking.rideDate} at ${booking.timeSlot} in ${booking.city}. Status: ${booking.status}. See My Rides to manage it.`);
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Booking failed'); }
    finally { setBusy(false); }
  }

  if (error) return <section className="mx-auto max-w-4xl px-5 py-20"><p role="alert" className="border border-red-200 bg-red-50 p-4 text-red-700">{error}</p></section>;
  if (!model) return <section className="mx-auto max-w-4xl px-5 py-20 text-muted">Loading model…</section>;

  const input = 'mt-2 w-full border border-line px-4 py-3 text-sm outline-none focus:border-ink';
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10">
      <Link href="/models" className="text-sm font-bold tracking-wide uppercase">← All models</Link>
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-l-[8rem] bg-blob">
            <Image src={model.imageUrl} alt={model.name} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            <SpecCard value={String(model.weightLbs)} unit="lbs" label="Net Weight" />
            <SpecCard value={String(model.topSpeedMph)} unit="mph" label="Top Speed" />
            <SpecCard value={String(model.rangeMiles)} unit="miles" label="Max Range" />
            <SpecCard value={String(model.torqueNm)} unit="nm" label="Max Torque" />
            <SpecCard value={`${model.slopePercent}%`} unit="slope" label="Hill Climbing" />
            <SpecCard value={model.batteryKwh} unit="kWh" label={`Battery · ${model.chargeHours}h charge`} />
          </div>
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">{model.category} · {model.code}</p>
          <h1 className="mt-2 text-5xl font-extrabold tracking-tight">{model.name}</h1>
          <p className="mt-3 text-lg text-muted">{model.tagline}</p>
          <p className="mt-6 text-3xl font-extrabold">{formatInr(model.priceInr)} <span className="text-sm font-medium text-muted">ex-showroom</span></p>
          <p className="mt-6 leading-relaxed text-neutral-600">{model.description}</p>
          <p className="mt-4 text-sm text-muted">Brakes: <strong className="text-ink">{model.brakes}</strong></p>

          <div className="mt-10 border border-line p-6">
            <h2 className="text-xl font-extrabold">Book a test ride</h2>
            {!ready ? <p className="mt-3 text-sm text-muted">Checking your session…</p>
              : !session ? (
                <p className="mt-3 text-sm text-muted">Please <Link href="/login" className="font-bold text-ink underline">log in</Link> or <Link href="/register" className="font-bold text-ink underline">sign up</Link> to book a test ride.</p>
              ) : (
                <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-bold tracking-wider uppercase">Date
                    <input required type="date" min={today} value={form.rideDate} onChange={(e) => setForm({ ...form, rideDate: e.target.value })} className={input} />
                  </label>
                  <label className="text-xs font-bold tracking-wider uppercase">Time slot
                    <select value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })} className={input}>
                      {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </label>
                  <label className="text-xs font-bold tracking-wider uppercase">City
                    <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Kanpur" className={input} />
                  </label>
                  <label className="text-xs font-bold tracking-wider uppercase">Phone
                    <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className={input} />
                  </label>
                  <button disabled={busy} className="bg-ink px-6 py-3.5 text-sm font-bold tracking-wider text-white uppercase hover:bg-neutral-700 disabled:opacity-50 sm:col-span-2">
                    {busy ? 'Booking…' : 'Confirm test ride'}
                  </button>
                </form>
              )}
            {message && <p role="status" className="mt-4 border border-line bg-neutral-50 p-4 text-sm">{message}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

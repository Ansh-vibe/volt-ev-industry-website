'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession } from '@/components/session';
import { cancelBooking, listMyBookings } from '@/lib/api';
import { formatInr, type TestRideBooking } from '@/lib/types';

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800', CONFIRMED: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-neutral-200 text-neutral-700', CANCELLED: 'bg-red-100 text-red-700',
};

export default function BookingsPage() {
  const { session, ready } = useSession();
  const [bookings, setBookings] = useState<TestRideBooking[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    if (!session) return;
    listMyBookings(session.token).then(setBookings).catch((e: Error) => setError(e.message)).finally(() => setLoading(false));
  }, [ready, session]);

  async function cancel(id: string) {
    if (!session) return;
    try { const updated = await cancelBooking(id, session.token); setBookings((b) => b.map((x) => x.id === id ? updated : x)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Cancel failed'); }
  }

  if (ready && !session) return (
    <section className="mx-auto max-w-3xl px-5 py-20 text-center">
      <h1 className="text-4xl font-extrabold">My test rides</h1>
      <p className="mt-4 text-muted">Please <Link href="/login" className="font-bold text-ink underline">log in</Link> to see your bookings.</p>
    </section>
  );

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 lg:px-10">
      <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">Bookings</p>
      <h1 className="mt-2 text-5xl font-extrabold tracking-tight">My test rides</h1>
      {error && <p role="alert" className="mt-8 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-10 text-muted">Loading bookings…</p>}
      {!loading && bookings.length === 0 && (
        <div className="mt-10 border border-line p-10 text-center">
          <p className="text-muted">No test rides yet.</p>
          <Link href="/models" className="mt-4 inline-block bg-ink px-6 py-3 text-sm font-bold tracking-wider text-white uppercase">Browse models</Link>
        </div>
      )}
      <div className="mt-10 grid gap-5">
        {bookings.map((b) => (
          <article key={b.id} className="grid overflow-hidden border border-line bg-white sm:grid-cols-[220px_1fr]">
            <div className="relative min-h-[160px] bg-blob">
              <Image src={b.model.imageUrl} alt={b.model.name} fill sizes="220px" className="object-cover" />
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold">{b.model.name} <span className="text-sm font-medium text-muted">· {formatInr(b.model.priceInr)}</span></h2>
                <span className={`px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${STATUS_STYLE[b.status]}`}>{b.status}</span>
              </div>
              <p className="mt-3 text-sm text-muted">{b.rideDate} at {b.timeSlot} · {b.city} · {b.phone}</p>
              <div className="mt-5 flex gap-3">
                <Link href={`/models/${b.model.id}`} className="border border-ink px-4 py-2 text-xs font-bold tracking-wider uppercase hover:bg-neutral-100">View model</Link>
                {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                  <button onClick={() => cancel(b.id)} className="bg-ink px-4 py-2 text-xs font-bold tracking-wider text-white uppercase hover:bg-neutral-700">Cancel booking</button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

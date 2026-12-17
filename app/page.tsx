'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SpecCard } from '@/components/chrome';
import { ModelCard } from '@/components/model-card';
import { listModels } from '@/lib/api';
import type { EvModel } from '@/lib/types';

const FALLBACK_SPECS = [
  { value: '105', unit: 'lbs', label: 'Net Weight' },
  { value: '26', unit: 'mph', label: 'Top Speed' },
  { value: '38', unit: 'miles', label: 'Max Range' },
  { value: '89', unit: 'nm', label: 'Max Torque' },
  { value: '22%', unit: 'slope', label: 'Hill Climbing' },
  { value: '2x', unit: '', label: 'Hydraulic Disc Brakes' },
];

export default function HomePage() {
  const [models, setModels] = useState<EvModel[]>([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    listModels({ pageSize: 12 }).then((p) => setModels([...p.data].sort((a, b) => (a.code === 'VOLT-01' ? -1 : b.code === 'VOLT-01' ? 1 : 0)))).catch((e: Error) => setError(e.message));
  }, []);
  const featured = models[index % Math.max(models.length, 1)];
  const specs = featured ? [
    { value: String(featured.weightLbs), unit: 'lbs', label: 'Net Weight' },
    { value: String(featured.topSpeedMph), unit: 'mph', label: 'Top Speed' },
    { value: String(featured.rangeMiles), unit: 'miles', label: 'Max Range' },
    { value: String(featured.torqueNm), unit: 'nm', label: 'Max Torque' },
    { value: `${featured.slopePercent}%`, unit: 'slope', label: 'Hill Climbing' },
    { value: featured.brakes.startsWith('2x') ? '2x' : 'ABS', unit: '', label: featured.brakes },
  ] : FALLBACK_SPECS;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 lg:px-10 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="animate-rise relative z-10">
              <h1 className="text-[52px] leading-[1.02] font-light tracking-tight uppercase sm:text-[72px] lg:text-[84px]">
                Let’s ride<br /><span className="font-extrabold">the future.</span>
              </h1>
              <div className="mt-8 h-[3px] w-44 bg-ink" />
              <p className="mt-8 max-w-[260px] text-[15px] leading-relaxed text-neutral-600">Simple and sleek design with users in mind.</p>
              <div className="mt-10 flex flex-wrap items-center gap-8">
                <Link href={featured ? `/models/${featured.id}` : '/models'} className="group inline-flex items-center gap-4 font-semibold">
                  <span className="grid h-11 w-11 place-items-center bg-ink text-white transition group-hover:bg-neutral-700" aria-hidden="true">→</span> Buy now
                </Link>
                <Link href="#gallery" className="flex items-center gap-3 text-sm font-medium">
                  <span className="max-w-[90px] leading-snug">Watch our video how it works</span>
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-dashed border-neutral-400 text-[10px] tracking-widest" aria-hidden="true">▶</span>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute top-1/2 right-0 h-[88%] w-[88%] -translate-y-1/2 rounded-l-full bg-blob" aria-hidden="true" />
              <div className="relative aspect-[4/3]">
                <Image src={featured?.imageUrl ?? '/images/hero-scooter.jpg'} alt={featured?.name ?? 'Volt electric scooter'} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="rounded-l-[10rem] object-cover" />
              </div>
              <div className="mt-4 flex items-end justify-end gap-6">
                <span className="text-[72px] leading-none font-extralight text-neutral-300">{String((index % Math.max(models.length, 1)) + 1).padStart(2, '0')}</span>
                <div className="mb-3 flex overflow-hidden rounded-full border border-line">
                  <button aria-label="Previous model" onClick={() => setIndex((i) => (i - 1 + Math.max(models.length, 1)) % Math.max(models.length, 1))} className="px-4 py-2 hover:bg-neutral-100">‹</button>
                  <button aria-label="Next model" onClick={() => setIndex((i) => (i + 1) % Math.max(models.length, 1))} className="border-l border-line px-4 py-2 hover:bg-neutral-100">›</button>
                </div>
              </div>
              {featured && <p className="text-right text-sm font-semibold">{featured.name} · {featured.tagline}</p>}
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {specs.map((s) => <SpecCard key={s.label} {...s} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">The lineup</p>
            <h2 className="mt-2 text-4xl font-extrabold tracking-tight">Choose your ride</h2>
          </div>
          <Link href="/models" className="font-bold tracking-wide uppercase underline underline-offset-8">View all models →</Link>
        </div>
        {error && <p role="alert" className="mt-8 border border-red-200 bg-red-50 p-4 text-sm text-red-700">Models could not be loaded: {error}</p>}
        {!error && models.length === 0 && <p className="mt-8 text-muted">Loading models…</p>}
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {models.map((m) => <ModelCard key={m.id} model={m} />)}
        </div>
      </section>

      <section className="bg-ink py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-3 lg:px-10">
          {[
            ['Instant torque', 'Electric motors deliver full torque from a standstill. No gears, no lag, just go.'],
            ['Charge anywhere', 'Removable and fast-charge batteries mean a top-up at home, work or on the road.'],
            ['Built to stop', 'Hydraulic disc brakes and regenerative braking keep every ride controlled and efficient.'],
          ].map(([title, body]) => (
            <article key={title}>
              <p className="text-4xl font-extralight text-neutral-500">0{['Instant torque', 'Charge anywhere', 'Built to stop'].indexOf(title) + 1}</p>
              <h3 className="mt-3 text-xl font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
        <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">Gallery</p>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight">On the road</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {['/images/gallery-1.jpg', '/images/gallery-2.jpg', '/images/gallery-3.jpg'].map((src, i) => (
            <div key={src} className={`relative overflow-hidden ${i === 0 ? 'aspect-[4/5] md:row-span-2 md:aspect-auto md:min-h-[520px]' : 'aspect-[4/3]'}`}>
              <Image src={src} alt={`Volt EV gallery photo ${i + 1}`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 hover:scale-105" />
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-5 pb-20">
        <h2 className="text-4xl font-extrabold tracking-tight">Questions, answered</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {[
            ['How do I book a test ride?', 'Create an account, open any model, and pick a date, time slot and city. You can hold one active test ride per model per day, and cancel free of charge from My Rides.'],
            ['What licence do I need?', 'Carry a valid driving licence appropriate for the model category and a government photo ID on the day of your ride.'],
            ['How long does charging take?', 'Charging time is listed on every model page. Our fastest models DC fast-charge in about an hour; home charging takes a few hours.'],
            ['Is there a payment for a test ride?', 'No. Test rides are free and there is no online payment on this site.'],
          ].map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="cursor-pointer list-none font-bold">{q}<span className="float-right text-neutral-400 group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 bg-blob px-8 py-12 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight uppercase">Let’s ride the future.</h2>
          <Link href="/models" className="mt-6 inline-block bg-ink px-8 py-3.5 text-sm font-bold tracking-wider text-white uppercase hover:bg-neutral-700">Book a test ride</Link>
        </div>
      </section>
    </>
  );
}

'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ModelCard } from '@/components/model-card';
import { listModels } from '@/lib/api';
import type { EvModel } from '@/lib/types';

function ModelsInner() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('priceInr');
  const [models, setModels] = useState<EvModel[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => { setLoading(true);
      listModels({ q, category, maxPrice: maxPrice || undefined, sort, pageSize: 24 })
        .then((p) => { setModels(p.data); setError(''); })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, category, maxPrice, sort]);

  const input = 'w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink';
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-10">
      <p className="text-xs font-bold tracking-[0.24em] text-neutral-400 uppercase">Products</p>
      <h1 className="mt-2 text-5xl font-extrabold tracking-tight">Electric lineup</h1>
      <div className="mt-10 grid gap-4 border border-line bg-neutral-50 p-5 md:grid-cols-4">
        <label className="text-xs font-bold tracking-wider uppercase">Search
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or code" className={`${input} mt-2`} />
        </label>
        <label className="text-xs font-bold tracking-wider uppercase">Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-2`}>
            <option value="">All categories</option><option value="SCOOTER">Scooter</option><option value="MOTORCYCLE">Motorcycle</option><option value="MOPED">Moped</option>
          </select>
        </label>
        <label className="text-xs font-bold tracking-wider uppercase">Max price (₹)
          <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="300000" className={`${input} mt-2`} />
        </label>
        <label className="text-xs font-bold tracking-wider uppercase">Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${input} mt-2`}>
            <option value="priceInr">Price</option><option value="rangeMiles">Range</option><option value="topSpeedMph">Top speed</option><option value="name">Name</option>
          </select>
        </label>
      </div>
      {error && <p role="alert" className="mt-8 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-10 text-muted">Loading models…</p>}
      {!loading && !error && models.length === 0 && <p className="mt-10 text-muted">No models match those filters.</p>}
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {models.map((m) => <ModelCard key={m.id} model={m} />)}
      </div>
    </section>
  );
}
export default function ModelsPage() { return <Suspense><ModelsInner /></Suspense>; }

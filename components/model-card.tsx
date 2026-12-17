import Image from 'next/image';
import Link from 'next/link';
import { formatInr, type EvModel } from '@/lib/types';

export function ModelCard({ model }: { model: EvModel }) {
  return (
    <article className="card-lift group overflow-hidden border border-line bg-white">
      <Link href={`/models/${model.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-blob">
          <Image src={model.imageUrl} alt={model.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
          <span className="absolute top-4 left-4 bg-white px-3 py-1 text-[11px] font-bold tracking-[0.16em] uppercase">{model.category}</span>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-extrabold tracking-tight">{model.name}</h3>
            <p className="font-extrabold whitespace-nowrap">{formatInr(model.priceInr)}</p>
          </div>
          <p className="mt-1 text-sm text-muted">{model.tagline}</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center">
            <div><dt className="text-[11px] tracking-wider text-neutral-400 uppercase">Range</dt><dd className="font-bold">{model.rangeMiles} mi</dd></div>
            <div><dt className="text-[11px] tracking-wider text-neutral-400 uppercase">Top speed</dt><dd className="font-bold">{model.topSpeedMph} mph</dd></div>
            <div><dt className="text-[11px] tracking-wider text-neutral-400 uppercase">Torque</dt><dd className="font-bold">{model.torqueNm} Nm</dd></div>
          </dl>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold tracking-wide uppercase">Book a test ride <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    </article>
  );
}

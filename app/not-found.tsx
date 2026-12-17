import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="text-7xl font-extralight text-neutral-300">404</p>
      <h1 className="mt-4 text-4xl font-extrabold">This road ends here</h1>
      <Link href="/models" className="mt-8 inline-block bg-ink px-6 py-3 text-sm font-bold tracking-wider text-white uppercase">Browse models</Link>
    </section>
  );
}

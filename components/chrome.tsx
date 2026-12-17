'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from './session';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Volt EV home">
      <svg width="38" height="26" viewBox="0 0 38 26" fill="none" aria-hidden="true">
        <circle cx="9" cy="18" r="7" stroke="#111318" strokeWidth="3.4" />
        <circle cx="30" cy="18" r="7" stroke="#111318" strokeWidth="3.4" />
        <path d="M9 18 17 6h7l6 12M17 6l4 12" stroke="#111318" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight">VOLT<span className="font-light">EV</span></span>
    </Link>
  );
}

export function SiteHeader() {
  const { session, signOut } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const link = (href: string, label: string) => (
    <Link key={href} href={href} className={`text-[13px] font-medium tracking-[0.14em] uppercase transition hover:text-black ${pathname === href ? 'text-black underline underline-offset-8' : 'text-neutral-500'}`}>{label}</Link>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-10">
        <Logo />
        <nav className="hidden items-center gap-10 md:flex" aria-label="Primary">
          {link('/models', 'Products')}
          {link('/#gallery', 'Gallery')}
          {link('/#contact', 'Contact')}
          {session && link('/bookings', 'My Rides')}
          {session?.user.role === 'ADMIN' && link('/admin', 'Admin')}
        </nav>
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <span className="hidden text-sm text-neutral-500 sm:block">{session.user.name}</span>
              <button onClick={() => { signOut(); router.push('/'); }} className="bg-ink px-5 py-2.5 text-[13px] font-semibold tracking-wider text-white uppercase transition hover:bg-neutral-700">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[13px] font-medium tracking-[0.14em] text-neutral-600 uppercase hover:text-black">Log in</Link>
              <Link href="/register" className="bg-ink px-5 py-2.5 text-[13px] font-semibold tracking-wider text-white uppercase transition hover:bg-neutral-700">Sign up</Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-6 overflow-x-auto px-5 pb-3 md:hidden" aria-label="Mobile">
        {link('/models', 'Products')}{link('/#gallery', 'Gallery')}{link('/#contact', 'Contact')}
        {session && link('/bookings', 'My Rides')}
        {session?.user.role === 'ADMIN' && link('/admin', 'Admin')}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-line bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-10">
        <div>
          <p className="text-xl font-extrabold">VOLT<span className="font-light">EV</span></p>
          <p className="mt-3 max-w-xs text-sm text-neutral-400">Simple and sleek electric rides, designed with users in mind.</p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">Products</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/models?category=SCOOTER" className="hover:underline">Scooters</Link></li>
            <li><Link href="/models?category=MOTORCYCLE" className="hover:underline">Motorcycles</Link></li>
            <li><Link href="/models?category=MOPED" className="hover:underline">Mopeds</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">Company</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/#gallery" className="hover:underline">Gallery</Link></li>
            <li><Link href="/#faq" className="hover:underline">FAQ</Link></li>
            <li><Link href="/bookings" className="hover:underline">My test rides</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">Contact</p>
          <p className="mt-4 text-sm text-neutral-300">hello@voltev.example<br />Mon–Sat, 9am–7pm IST</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-neutral-500">© {new Date().getFullYear()} Volt EV. Ride the future.</div>
    </footer>
  );
}

export function SpecCard({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div className="bg-white px-5 py-6 shadow-[0_10px_35px_rgb(17_19_24/0.08)]">
      <p className="text-[26px] leading-none font-extrabold tracking-tight">{value} <span className="text-[13px] font-semibold text-neutral-500">{unit}</span></p>
      <p className="mt-2 text-[11px] tracking-wide text-neutral-500">{label}</p>
    </div>
  );
}

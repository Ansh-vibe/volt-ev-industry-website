'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { login, register } from '@/lib/api';
import { useSession } from './session';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const { signIn } = useSession();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = 'mt-2 w-full border border-line px-4 py-3 text-sm outline-none focus:border-ink';

  async function submit(e: FormEvent) {
    e.preventDefault(); setError('');
    if (mode === 'register' && form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setBusy(true);
    try {
      const auth = mode === 'register' ? await register(form.name, form.email, form.password) : await login(form.email, form.password);
      signIn(auth); router.push('/models');
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }

  return (
    <section className="mx-auto grid max-w-5xl overflow-hidden border border-line md:grid-cols-2 my-14 mx-5 sm:mx-auto">
      <div className="relative hidden min-h-[520px] md:block">
        <Image src="/images/hero-scooter.jpg" alt="Volt electric ride" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <p className="absolute bottom-8 left-8 text-3xl font-extrabold text-white uppercase">Let’s ride<br />the future.</p>
      </div>
      <form onSubmit={submit} className="p-8 sm:p-12">
        <h1 className="text-3xl font-extrabold tracking-tight">{mode === 'register' ? 'Create account' : 'Welcome back'}</h1>
        <p className="mt-2 text-sm text-muted">{mode === 'register' ? 'Sign up to book test rides.' : 'Log in to manage your test rides.'}</p>
        <div className="mt-8 grid gap-5">
          {mode === 'register' && (
            <label className="text-xs font-bold tracking-wider uppercase">Name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} autoComplete="name" />
            </label>
          )}
          <label className="text-xs font-bold tracking-wider uppercase">Email
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} autoComplete="email" />
          </label>
          <label className="text-xs font-bold tracking-wider uppercase">Password
            <input required type="password" minLength={mode === 'register' ? 8 : 1} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
          </label>
          {mode === 'register' && (
            <label className="text-xs font-bold tracking-wider uppercase">Confirm password
              <input required type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className={input} autoComplete="new-password" />
            </label>
          )}
        </div>
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="mt-8 w-full bg-ink py-3.5 text-sm font-bold tracking-wider text-white uppercase hover:bg-neutral-700 disabled:opacity-50">
          {busy ? 'Please wait…' : mode === 'register' ? 'Sign up' : 'Log in'}
        </button>
        <p className="mt-5 text-center text-sm text-muted">
          {mode === 'register' ? <>Already have an account? <Link href="/login" className="font-bold text-ink underline">Log in</Link></>
            : <>New here? <Link href="/register" className="font-bold text-ink underline">Sign up</Link></>}
        </p>
      </form>
    </section>
  );
}

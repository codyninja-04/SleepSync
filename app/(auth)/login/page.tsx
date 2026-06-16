'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

// Magic-link login. No passwords — we email a one-time link and let Supabase
// handle the session. Keeps onboarding friction near zero.
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setStatus('error');
      setErrorMsg(error.message);
    } else {
      setStatus('sent');
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="mb-10 text-lg font-semibold tracking-tight">
        SleepSync
      </Link>

      {status === 'sent' ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <h1 className="text-xl font-semibold">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            We sent a sign-in link to <span className="text-neutral-200">{email}</span>. Open it on
            this device and you&apos;re in.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            Enter your email and we&apos;ll send you a magic link. No password to remember.
          </p>

          <label className="mt-6 block text-sm font-medium text-neutral-300" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none transition focus:border-indigo-400/60"
          />

          {status === 'error' && (
            <p className="mt-3 text-sm text-red-400">{errorMsg || 'Something went wrong.'}</p>
          )}

          <button
            type="submit"
            disabled={status === 'sending'}
            className="mt-6 w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
          >
            {status === 'sending' ? 'Sending link…' : 'Send magic link'}
          </button>
        </form>
      )}
    </main>
  );
}

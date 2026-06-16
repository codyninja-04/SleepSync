'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/actions';

// Persistent top navigation for the authenticated app. Keeps the four main
// destinations one tap away.
const LINKS = [
  { href: '/dashboard', label: 'Today' },
  { href: '/schedule', label: 'Schedule' },
  { href: '/wearable', label: 'Wearable' },
];

export function AppNav({ name }: { name?: string }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
        <Link href="/dashboard" className="text-base font-semibold tracking-tight">
          SleepSync
        </Link>
        <nav className="flex items-center gap-1">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 text-sm transition ${
                  active ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-neutral-100'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {name && <span className="hidden text-sm text-neutral-400 sm:inline">{name}</span>}
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/40 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

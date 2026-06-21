'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-500 text-lg font-black text-slate-950 shadow-lg shadow-cyan-500/20">
              T
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">Trao</p>
              <p className="text-sm text-slate-400">AI Travel Planner</p>
            </div>
          </Link>

          <nav className="flex items-center gap-2 text-sm">
            <Link href="/" className={`rounded-full px-4 py-2 transition ${pathname === '/' ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
              Home
            </Link>
            <Link href="/dashboard" className={`rounded-full px-4 py-2 transition ${pathname?.startsWith('/dashboard') ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
              Dashboard
            </Link>
            <Link href="/login" className="rounded-full border border-cyan-400/30 px-4 py-2 text-cyan-200 transition hover:bg-cyan-400/10">Sign in</Link>
            <Link href="/register" className="rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-300">Create account</Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}

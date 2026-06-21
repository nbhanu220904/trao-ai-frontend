import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
      <section className="flex flex-col justify-center space-y-6">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Secure access</p>
        <h1 className="max-w-2xl text-5xl font-black tracking-tight text-white">Sign in to your travel vault.</h1>
        <p className="max-w-xl text-lg leading-8 text-slate-300">Each account gets isolated trip storage, protected itinerary editing, and access to the AI packing assistant.</p>
        <Link href="/register" className="w-fit rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
          New here? Create an account
        </Link>
      </section>
      <div className="flex items-center justify-center">
        <AuthForm mode="login" />
      </div>
    </main>
  );
}

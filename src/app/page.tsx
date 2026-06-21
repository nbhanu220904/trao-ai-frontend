import { Hero } from '@/components/hero';

export default function Home() {
  return (
    <main className="bg-[#020617] text-white">
      <Hero />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
        {[
          ['Auth', 'JWT login and registration with protected routes.'],
          ['Generation', 'Trip data is created through the backend API and stored under the signed-in user.'],
          ['Editing', 'Days, activities, hotels, and packing items can be updated without losing the rest of the itinerary.'],
        ].map(([title, body]) => (
          <article key={title} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">{title}</p>
            <p className="mt-3 text-lg leading-8 text-slate-200">{body}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

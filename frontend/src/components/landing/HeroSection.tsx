import { JourneySearch } from './JourneySearch';

export function HeroSection() {
  return (
    <section className="relative z-10 w-full bg-brand-900">
      <div
        className="absolute inset-0 bg-[url('/assets/images/hero/hero-1.png')] bg-cover bg-center"
        style={{ opacity: 0.18, filter: 'grayscale(1)' }}
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="text-white lg:col-span-5">
            <h1 className="max-w-lg font-display text-6xl font-semibold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              A window seat.<br />A new somewhere.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-200">
              Find a train across India. Compare schedules, add your travellers, and keep every booking in one place.
            </p>
            <div className="mt-8 flex items-center gap-3 text-sm text-white/90">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[#f2c94c]" aria-hidden />
              <span>From the first station to the last stop.</span>
            </div>
          </div>

          <div id="search" className="lg:col-span-7">
            <JourneySearch />
          </div>
        </div>
      </div>
    </section>
  );
}

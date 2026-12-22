import { JourneySearch } from './JourneySearch';

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-brand-950">
      <div
        className="absolute inset-0 bg-[url('/assets/images/hero/hero-2.jpg')] bg-cover bg-center"
        style={{ filter: 'brightness(0.45) contrast(1.05)' }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-b from-brand-950/60 via-brand-950/40 to-brand-950/80" aria-hidden />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="text-white lg:col-span-5">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-white/95 backdrop-blur-sm">
              Real-time seats · Instant PNR · Secure checkout
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Your journey starts here.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-200">
              Search live train schedules across India, select your preferred berth, and confirm your e-ticket in seconds.
            </p>
          </div>

          <div id="search" className="lg:col-span-7">
            <JourneySearch />
          </div>
        </div>
      </div>
    </section>
  );
}

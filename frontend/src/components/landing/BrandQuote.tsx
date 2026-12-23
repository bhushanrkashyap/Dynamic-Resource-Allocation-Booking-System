export function BrandQuote() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 py-20">
      <div className="rounded-2xl overflow-hidden bg-slate-900 text-white">
        <div className="relative h-56 bg-[url('/assets/images/destinations/kerala.jpg')] bg-cover bg-center brightness-75" />
        <div className="p-8 text-center">
          <blockquote className="mx-auto max-w-3xl text-2xl font-semibold leading-relaxed">
            "Some journeys take you somewhere. The best ones make the journey part of the memory."
          </blockquote>
          <p className="mt-4 text-sm text-white/80">— RailVoyage</p>
        </div>
      </div>
    </section>
  );
}

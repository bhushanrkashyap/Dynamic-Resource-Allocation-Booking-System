const FEATURES = [
  { title: 'Secure Booking', desc: 'Authentication, sandbox payments and protected user data operated by existing backend.' },
  { title: 'Fast Search', desc: 'Search results powered by the existing train search service for real schedules.' },
  { title: 'Simple Booking', desc: 'Guided booking flow from search to confirmation.' },
  { title: 'Digital Tickets', desc: 'All booking records are stored in My Bookings for easy access.' },
];

export function FeatureGrid() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-slate-900">Why RailVoyage</h2>
        <p className="mt-2 text-sm text-slate-600">Thoughtful features for modern rail travel.</p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

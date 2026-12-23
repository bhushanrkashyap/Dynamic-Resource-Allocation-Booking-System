const STEPS = [
  { id: '01', title: 'Search trains', text: 'Choose your departure station, destination, and travel date.' },
  { id: '02', title: 'Add travellers', text: 'Enter passenger details and choose a berth preference. Seats are assigned automatically.' },
  { id: '03', title: 'Confirm your booking', text: 'Complete the demo payment, then find your confirmation in My bookings.' },
];

export function JourneySteps() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">How booking works</h2>
        <p className="mt-1 text-sm text-slate-600">From search to confirmed e-ticket in three steps.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div
            key={s.id}
            className="border-l-2 border-slate-300 py-2 pl-5"
          >
            <span className="font-display text-3xl font-semibold text-brand-900">
              {s.id}
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

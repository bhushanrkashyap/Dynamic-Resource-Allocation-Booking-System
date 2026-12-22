const STEPS = [
  { id: '01', title: 'Search routes', text: 'Enter origin, destination, and travel date for live schedules.' },
  { id: '02', title: 'Pick seats & berth', text: 'Add travellers and select your preferred berth allocation.' },
  { id: '03', title: 'Pay & get e-ticket', text: 'Complete secure checkout and receive your PNR immediately.' },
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
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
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

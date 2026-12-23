export function FinalCTA() {
  return (
    <section className="relative mx-auto mt-12 mb-20 max-w-7xl px-6">
      <div className="rounded-2xl overflow-hidden bg-slate-900 text-white">
        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="p-12">
            <h2 className="text-3xl font-bold">Where will your next journey take you?</h2>
            <p className="mt-3 max-w-lg text-slate-200">Find routes, compare classes and book secure tickets — all in one place.</p>
            <div className="mt-6">
              <a href="/search" className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-slate-900">Search trains</a>
            </div>
          </div>
          <div className="hidden lg:block bg-[url('/assets/images/destinations/goa.jpg')] bg-cover bg-center" />
        </div>
      </div>
    </section>
  );
}

import { SearchForm } from '../../components/search/SearchForm';

export function JourneySearch() {
  return (
    <div
      className="w-full rounded-2xl border border-white/20 bg-white/95 p-6 shadow-2xl backdrop-blur-md"
      role="region"
      aria-label="Search for trains"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Find your train</h2>
        <span className="text-xs font-medium text-slate-500">30,000+ routes</span>
      </div>
      <SearchForm />
    </div>
  );
}

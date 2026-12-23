import { SearchForm } from '../../components/search/SearchForm';

export function JourneySearch() {
  return (
    <div
      className="w-full rounded-lg border-t-4 border-[#f2c94c] bg-white p-5 shadow-xl sm:p-7"
      role="region"
      aria-label="Search for trains"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-3xl font-semibold text-brand-900">Where are you headed?</h2>
      </div>
      <SearchForm />
    </div>
  );
}

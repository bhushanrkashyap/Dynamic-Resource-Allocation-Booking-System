import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

export function DestinationCard({ title, subtitle, source, destination }: { title: string; subtitle: string; source: string; destination: string }) {
  return (
    <Link
      to={`/?source=${source}&destination=${destination}#search`}
      className="group rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-brand-900 hover:bg-blue-50"
    >
      <MapPin size={20} className="text-brand-900" aria-hidden />
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      <p className="mt-4 text-sm font-semibold text-blue-700">Choose travel date</p>
    </Link>
  );
}

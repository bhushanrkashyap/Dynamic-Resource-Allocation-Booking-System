import { Link } from 'react-router-dom';
import { ArrowRight, Armchair, Clock, MapPinned, Route } from 'lucide-react';
import type { TrainSearchResult } from '../../types/train';
import { cn } from '../../utils/classNames';

export function TrainCard({ train, className }: { train: TrainSearchResult; className?: string }) {
  const hasSeatInfo = typeof train.seatAvailability === 'number';

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <MapPinned size={14} className="text-blue-600" />
            <span className="font-semibold text-brand-900">#{train.trainNumber}</span>
            <span>·</span>
            <span>{train.trainType ?? 'Train'}</span>
            <span>·</span>
            <span>{train.journeyDate}</span>
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-slate-900">
            {train.source} <span className="text-slate-400">→</span> {train.destination}
          </h3>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {train.currentStatus ?? 'Scheduled'}
          </span>
          {train.confirmationStatus && (
            <p className="mt-1 text-xs text-slate-500">{train.confirmationStatus}</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3.5 text-sm text-slate-600">
        <span className="flex items-center gap-1.5">
          <Armchair size={15} className="text-slate-400" />
          <span className={hasSeatInfo && train.seatAvailability! > 20 ? 'font-medium text-green-700' : 'font-medium text-slate-700'}>
            {hasSeatInfo ? `${train.seatAvailability} seats available` : 'Check availability'}
          </span>
        </span>
        {train.travelDistance != null && (
          <span className="flex items-center gap-1.5 text-slate-500">
            <Route size={15} className="text-slate-400" />
            {train.travelDistance} km
          </span>
        )}
        {train.travelTime != null && (
          <span className="flex items-center gap-1.5 text-slate-500">
            <Clock size={15} className="text-slate-400" />
            {train.travelTime} min
          </span>
        )}

        <div className="ml-auto flex items-center gap-3">
          {train.bookable && train.bookableTrainId ? (
            <Link
              to={`/train/${train.bookableTrainId}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Book now <ArrowRight size={15} />
            </Link>
          ) : (
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
              Schedule info only
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

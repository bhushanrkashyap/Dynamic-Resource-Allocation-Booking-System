import { HeroSection } from '../components/landing/HeroSection';
import { JourneySteps } from '../components/landing/JourneySteps';
import { DestinationCard } from '../components/landing/DestinationCard';

const POPULAR_ROUTES = [
  { title: 'Delhi to Mumbai', subtitle: 'New Delhi to Mumbai CSMT', source: 'NDLS', destination: 'CSMT' },
  { title: 'Chennai to Bengaluru', subtitle: 'Chennai Central to KSR Bengaluru', source: 'MAS', destination: 'SBC' },
  { title: 'Delhi to Chennai', subtitle: 'New Delhi to Chennai Central', source: 'NDLS', destination: 'MAS' },
  { title: 'Bengaluru to Mysuru', subtitle: 'KSR Bengaluru to Mysuru Junction', source: 'SBC', destination: 'MYS' },
];

export function LandingPage() {
  return (
    <div className="flex flex-col pb-12">
      <HeroSection />

      <section className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-4xl font-semibold text-brand-900">Find your next connection</h2>
            <p className="mt-2 text-base text-slate-600">Start with a route. Pick the date that works for you.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_ROUTES.map((route) => (
            <DestinationCard
              key={route.title}
              title={route.title}
              subtitle={route.subtitle}
              source={route.source}
              destination={route.destination}
            />
          ))}
        </div>
      </section>

      <JourneySteps />
    </div>
  );
}

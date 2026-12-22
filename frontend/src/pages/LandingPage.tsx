import { HeroSection } from '../components/landing/HeroSection';
import { JourneySteps } from '../components/landing/JourneySteps';
import { DestinationCard } from '../components/landing/DestinationCard';

const POPULAR_ROUTES = [
  { title: 'Bengaluru → Goa', subtitle: 'Scenic coastal route', image: '/assets/images/destinations/goa.jpg' },
  { title: 'Mumbai → Goa', subtitle: 'Konkan railway views', image: '/assets/images/destinations/mumbai.jpg' },
  { title: 'Delhi → Jaipur', subtitle: 'Pink City express', image: '/assets/images/destinations/jaipur.jpg' },
  { title: 'Bengaluru → Chennai', subtitle: 'Daily intercity link', image: '/assets/images/destinations/kerala.jpg' },
];

export function LandingPage() {
  return (
    <div className="flex flex-col pb-12">
      <HeroSection />

      <section className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular routes</h2>
            <p className="mt-1 text-sm text-slate-600">Frequently booked corridors across India.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_ROUTES.map((route) => (
            <DestinationCard
              key={route.title}
              title={route.title}
              subtitle={route.subtitle}
              image={route.image}
            />
          ))}
        </div>
      </section>

      <JourneySteps />
    </div>
  );
}

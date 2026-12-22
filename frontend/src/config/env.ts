// Service base URLs.
//
// IMPORTANT: these default to an empty string, which means "same origin".
//  - In development, Vite proxies /auth, /api/trains, /booking, /api/payments and
//    /profile to the backend services (see vite.config.ts).
//  - In production, nginx performs exactly the same reverse proxying (see nginx.conf),
//    so the browser never needs to know internal container hostnames or ports.
//
// Override with VITE_*_SERVICE_URL only when a service is hosted on a different origin.
export const env = {
  authUrl: import.meta.env.VITE_AUTH_SERVICE_URL ?? '',
  bookingUrl: import.meta.env.VITE_BOOKING_SERVICE_URL ?? '',
  paymentUrl: import.meta.env.VITE_PAYMENT_SERVICE_URL ?? '',
  mode: import.meta.env.MODE ?? 'development',
  isDev: import.meta.env.DEV ?? import.meta.env.MODE === 'development',
  isProd: import.meta.env.PROD ?? false,
};

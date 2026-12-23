import { test, expect, type APIRequestContext } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';

async function verifiedUser(request: APIRequestContext, suffix: string) {
  const email = `integration-${Date.now()}-${suffix}@example.test`;
  const password = 'Journey2026!';
  const registered = await request.post('/auth/register', { data: { userName: `Integration ${suffix}`, email, password,
    confirmPassword: password, country: 'India', city: 'Bengaluru', state: 'Karnataka', dateOfBirth: '1990-01-01',
    address: 'Local test fixture', phoneNumber: `9${randomInt(100_000_000, 999_999_999)}` } });
  expect(registered.status()).toBe(201);
  expect((await request.post('/auth/login', { data: { email, password } })).ok()).toBe(false);
  let id = '';
  await expect.poll(async () => {
    const inbox = await (await request.get('http://127.0.0.1:8025/api/v1/messages')).json();
    id = inbox.messages.find((m: { ID: string; To: { Address: string }[] }) => m.To.some(to => to.Address === email))?.ID ?? '';
    return id;
  }).not.toBe('');
  const message = await (await request.get(`http://127.0.0.1:8025/api/v1/message/${id}`)).json();
  const token = (message.Text + message.HTML).match(/[?&]token=([a-zA-Z0-9._%-]+)/)?.[1];
  expect((await request.get(`/auth/verify-email?token=${token}`)).ok()).toBe(true);
  const login = await request.post('/auth/login', { data: { email, password } });
  expect(login.ok()).toBe(true);
  const credentials = await login.json();
  return { email, password, ...credentials, headers: { Authorization: `Bearer ${credentials.accessToken}` } };
}

test('two real users race for one PostgreSQL seat; ownership, cancellation, payments and tokens work', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop' || !!process.env.APP_TEST_URL, 'Local integration fixture runs once.');
  test.setTimeout(120_000);
  const first = await verifiedUser(request, 'first');
  const second = await verifiedUser(request, 'second');
  const trainNumber = randomInt(600_000, 999_999);
  const sql = `INSERT INTO trains (train_number,train_name,source,destination,departure_time,arrival_time,duration_in_minutes,distance_km,total_seats,available_seats,fare,train_type,status,created_at,updated_at) VALUES (${trainNumber},'Local concurrency test','TESTSRC','TESTDST',NOW(),NOW()+INTERVAL '1 hour',60,100,1,1,100,'EXPRESS','ACTIVE',NOW(),NOW()) RETURNING id;`;
  const trainId = Number(execFileSync('docker', ['exec', 'dra-postgres', 'psql', '-U', 'postgres', '-d', 'booking_service', '-At', '-c', sql], { encoding: 'utf8' }).split('\n')[0]);
  expect(trainId).toBeGreaterThan(0);
  const date = new Date().toISOString().slice(0, 10);
  const payload = { trainId, travelDate: date, berthPreference: 'LOWER', passengers: [{ name: 'Test Traveller', age: 30, gender: 'MALE' }] };
  const results = await Promise.all([first, second].map(user => request.post('/booking', { headers: user.headers, data: payload })));
  expect(results.filter(r => r.ok())).toHaveLength(1);
  expect(results.filter(r => r.status() === 409)).toHaveLength(1);
  const winnerIndex = results.findIndex(r => r.ok());
  const winner = [first, second][winnerIndex];
  const loser = [first, second][1 - winnerIndex];
  const booking = await results[winnerIndex].json();
  expect((await request.get(`/booking/${booking.bookingId}`, { headers: loser.headers })).status()).toBe(403);
  const availability = await (await request.get(`/api/trains/${trainId}/availability?journeyDate=${date}`)).json();
  expect(availability.availableSeats).toBe(0);
  expect((await request.delete(`/booking/${booking.bookingId}`, { headers: winner.headers })).status()).toBe(204);
  expect((await (await request.get(`/api/trains/${trainId}/availability?journeyDate=${date}`)).json()).availableSeats).toBe(1);

  const held = await (await request.post('/booking', { headers: loser.headers, data: payload })).json();
  const paymentHeaders = { ...loser.headers, 'Idempotency-Key': `local-${Date.now()}` };
  const pay = await request.post('/api/payments/initiate', { headers: paymentHeaders, data: { bookingId: held.bookingId } });
  expect(pay.ok()).toBe(true);
  const payment = await pay.json();
  const repeated = await request.post('/api/payments/initiate', { headers: paymentHeaders, data: { bookingId: held.bookingId } });
  expect((await repeated.json()).paymentId).toBe(payment.paymentId);
  expect((await request.get(`/api/payments/${payment.paymentId}`, { headers: winner.headers })).status()).toBe(403);
  const cancelled = await request.post(`/api/payments/${payment.paymentId}/cancel`, { headers: loser.headers });
  expect(cancelled.ok()).toBe(true);
  expect((await cancelled.json()).status).toBe('CANCELLED');
  await expect.poll(async () => (await (await request.get(`/booking/${held.bookingId}`, { headers: loser.headers })).json()).bookingStatus).toBe('CANCELLED');

  const expires = await (await request.post('/booking', { headers: loser.headers, data: payload })).json();
  expect(Number.isInteger(expires.bookingId)).toBe(true);
  execFileSync('docker', ['exec', 'dra-postgres', 'psql', '-U', 'postgres', '-d', 'booking_service', '-c',
    `UPDATE bookings SET hold_expires_at=NOW()-INTERVAL '1 minute' WHERE id=${Number(expires.bookingId)} AND train_id=${trainId}`]);
  await expect.poll(async () => (await (await request.get(`/booking/${expires.bookingId}`, { headers: loser.headers })).json()).bookingStatus,
    { timeout: 45_000, intervals: [1000] }).toBe('EXPIRED');
  expect((await (await request.get(`/api/trains/${trainId}/availability?journeyDate=${date}`)).json()).availableSeats).toBe(1);

  const refreshed = await request.post('/auth/refresh-token', { data: { refreshToken: first.refreshToken } });
  expect(refreshed.ok()).toBe(true);
  expect((await refreshed.json()).accessToken).toBeTruthy();
  expect((await request.get('/profile/get-profile')).status()).toBe(403);
  expect((await request.get('/booking/my')).status()).toBe(401);
  expect((await request.post('/auth/oauth/google', { data: { idToken: 'invalid-test-token' } })).ok()).toBe(false);
  expect((await request.post('/auth/logout', { data: { refreshToken: first.refreshToken } })).ok()).toBe(true);
  expect((await request.post('/auth/refresh-token', { data: { refreshToken: first.refreshToken } })).ok()).toBe(false);
  expect((await request.post('/auth/forgot-password', { data: { email: first.email } })).ok()).toBe(true);
  let resetMessageId = '';
  await expect.poll(async () => {
    const inbox = await (await request.get('http://127.0.0.1:8025/api/v1/messages')).json();
    resetMessageId = inbox.messages.find((m: { ID: string; Subject: string; To: { Address: string }[] }) =>
      m.Subject.toLowerCase().includes('reset') && m.To.some(to => to.Address === first.email))?.ID ?? '';
    return resetMessageId;
  }).not.toBe('');
  const resetMail = await (await request.get(`http://127.0.0.1:8025/api/v1/message/${resetMessageId}`)).json();
  const resetToken = (resetMail.Text + resetMail.HTML).match(/[?&]token=([a-zA-Z0-9._%-]+)/)?.[1];
  const resetData = { token: resetToken, newPassword: 'ResetJourney2026!', confirmPassword: 'ResetJourney2026!' };
  expect((await request.post('/auth/reset-password', { data: resetData })).ok()).toBe(true);
  expect((await request.post('/auth/reset-password', { data: resetData })).ok()).toBe(false);
  expect((await request.post('/auth/login', { data: { email: first.email, password: resetData.newPassword } })).ok()).toBe(true);
});

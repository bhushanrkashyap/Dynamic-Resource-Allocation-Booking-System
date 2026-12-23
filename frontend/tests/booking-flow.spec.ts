import { test, expect } from '@playwright/test';

test('register, verify email, log in, book, pay, and view account', async ({ page, request }) => {
  test.skip(!!process.env.APP_TEST_URL, 'Registration uses the local Mailpit inbox only.');
  test.setTimeout(120_000);
  const email = `journey-${Date.now()}@example.test`;
  const password = 'Journey2026!';
  const registered = await request.post('/auth/register', { data: {
    userName: 'Journey Tester', email, password, confirmPassword: password,
    country: 'India', city: 'Bengaluru', state: 'Karnataka', dateOfBirth: '1995-06-15',
    address: 'Local integration test', phoneNumber: `9${Date.now().toString().slice(-9)}`,
  } });
  expect(registered.status()).toBe(201);
  let messageId = '';
  await expect.poll(async () => {
    const inbox = await (await request.get('http://127.0.0.1:8025/api/v1/messages')).json();
    messageId = inbox.messages.find((m: { ID: string; To: { Address: string }[] }) => m.To.some(to => to.Address === email))?.ID ?? '';
    return messageId;
  }).not.toBe('');
  const mail = await (await request.get(`http://127.0.0.1:8025/api/v1/message/${messageId}`)).json();
  const token = (mail.Text + mail.HTML).match(/[?&]token=([a-zA-Z0-9._%-]+)/)?.[1];
  expect(token).toBeTruthy();
  expect((await request.get(`/auth/verify-email?token=${token}`)).ok()).toBe(true);

  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByLabel('From', { exact: true }).fill('NDLS');
  await page.getByLabel('To', { exact: true }).fill('CSMT');
  const date = new Date();
  date.setDate(date.getDate() + 1);
  await page.getByLabel('Journey date').fill(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
  await page.getByRole('button', { name: 'Search trains' }).click();
  await page.getByRole('link', { name: 'Book now' }).first().click();
  await page.getByRole('link', { name: 'Continue to book' }).click();
  await expect(page.getByRole('heading', { name: 'Traveller details' })).toBeVisible();
  await page.getByLabel('Passenger name').fill('Journey Tester');
  await page.getByLabel('Age', { exact: true }).fill('30');
  await page.getByRole('button', { name: /Continue to payment/ }).click();
  await expect(page).toHaveURL(/\/payment\/\d+$/);
  const bookingId = page.url().split('/').pop();
  await page.getByRole('button', { name: /^Pay / }).click();
  await page.getByRole('button', { name: 'Confirm sandbox payment' }).click();
  await expect(page).toHaveURL(/\/confirmation\/\d+$/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Booking confirmed and paid' })).toBeVisible();
  const accessToken = await page.evaluate(() => localStorage.getItem('accessToken'));
  const headers = { Authorization: `Bearer ${accessToken}` };
  await expect.poll(async () => (await (await request.get(`/booking/${bookingId}`, { headers })).json()).bookingStatus).toBe('CONFIRMED');
  let ticketId = 0;
  await expect.poll(async () => {
    const result = await (await request.get(`http://127.0.0.1:8081/api/v1/notifications/booking/${bookingId}`)).json();
    const ticket = result.content.find((n: { ticketAvailable: boolean }) => n.ticketAvailable);
    ticketId = ticket?.id ?? 0;
    return ticket?.notificationStatus;
  }, { timeout: 30_000 }).toBe('SENT');
  const pdf = await request.get(`http://127.0.0.1:8081/api/v1/notifications/${ticketId}/ticket`);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
  await page.goto('/my-bookings');
  await expect(page.getByRole('heading', { name: 'My bookings', exact: false })).toBeVisible();
  await page.goto(`/my-bookings/${bookingId}`);
  await expect(page.getByRole('link', { name: 'View confirmation' })).toBeVisible();
  await page.goto('/account');
  await expect(page.getByLabel('Display name')).toHaveValue('Journey Tester');
  await page.getByLabel('Display name').fill('Updated Journey Tester');
  await page.getByLabel('City', { exact: true }).fill('Mysuru');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Your profile has been updated.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Display name')).toHaveValue('Updated Journey Tester');
  await expect(page.getByLabel('City', { exact: true })).toHaveValue('Mysuru');
  await page.goto('/account/change-password');
  await page.getByLabel('Current password', { exact: true }).fill(password);
  await page.getByLabel('New password', { exact: true }).fill('NewJourney2026!');
  await page.getByLabel('Confirm new password', { exact: true }).fill('NewJourney2026!');
  await page.getByRole('button', { name: 'Update password' }).click();
  await expect(page.getByText('Your password has been changed.', { exact: true })).toBeVisible();
  await page.goto('/payment/99999999');
  await expect(page.getByText('Payment unavailable', { exact: true })).toBeVisible();
});

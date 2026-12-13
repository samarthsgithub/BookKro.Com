// @ts-check
import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@ticketly.local';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'Admin!2345';

/** @param {number} daysAhead */
function localDateTime(daysAhead) {
  const d = new Date(Date.now() + daysAhead * 864e5);
  const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T19:30`;
}

/** @param {import('@playwright/test').Page} page @param {string} email @param {string} password */
async function logIn(page, email, password) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}

test('admin publishes an event; a new visitor finds it, books, reloads and cancels', async ({ page }) => {
  const unique = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`.toUpperCase();
  const eventName = `E2E Rooftop Sessions ${unique}`;

  // A logged-out visitor clicking a category is asked to log in, then lands back on that category.
  await page.goto('/');
  await page.getByRole('link', { name: /^music/i }).first().click();
  await expect(page.getByText(/log in to continue/i)).toBeVisible();
  await logIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await expect(page).toHaveURL(/\/events\?category=Music$/);

  // Admin creates an event (price in dollars, 3 seats).
  await page.getByRole('link', { name: 'Admin' }).click();
  await page.getByRole('button', { name: /create event/i }).click();
  await expect(page.getByText(/please fill in every field/i)).toBeVisible();
  await page.getByLabel('Name', { exact: true }).fill(eventName);
  await page.getByLabel('Event code').fill(`E2E-${unique}`);
  await page.getByLabel('Category').selectOption('Music');
  await page.getByLabel('Venue').fill('Skyline Terrace, Bengaluru');
  await page.getByLabel('Date and time').fill(localDateTime(12));
  await page.getByLabel(/price per ticket/i).fill('34.50');
  await page.getByLabel('Seats', { exact: true }).fill('3');
  await page.getByRole('button', { name: /create event/i }).click();
  await expect(page.getByText('Event created.')).toBeVisible();
  await page.getByRole('button', { name: /log out/i }).click();
  await expect(page).toHaveURL(/\/$/);

  // A new visitor signs up and is logged straight in.
  await page.goto('/register');
  await page.getByLabel('Email').fill(`e2e-${unique.toLowerCase()}@ticketly.test`);
  await page.getByLabel('Password', { exact: true }).fill('weakpass');
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByText(/requirements yet/i)).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('Str0ng!Pass');
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page).toHaveURL(/\/events$/);

  // Filters live in the URL and survive a reload.
  await page.getByLabel('Event name').fill(unique);
  await page.getByLabel(/max price/i).fill('40');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(new RegExp(`name=${unique}`));
  await page.reload();
  const card = page.getByRole('listitem').filter({ hasText: eventName });
  await expect(card).toBeVisible();

  // Book 2 of the 3 seats with the stepper.
  await card.getByRole('button', { name: /increase quantity/i }).click();
  await expect(card.getByText('Total $69.00')).toBeVisible();
  await card.getByRole('button', { name: 'Book' }).click();
  await expect(card.getByText(/booked 2 tickets/i)).toBeVisible();
  await expect(card.getByText(/only 1 seat left/i)).toBeVisible();
  await expect(card.getByRole('button', { name: /increase quantity/i })).toBeDisabled();

  // The booking shows on My Bookings with its event details, and survives a reload.
  await card.getByRole('link', { name: /view my bookings/i }).click();
  await page.reload();
  const booking = page.getByRole('listitem').filter({ hasText: eventName });
  await expect(booking.getByText('Skyline Terrace, Bengaluru')).toBeVisible();
  await expect(booking.getByText('$69.00')).toBeVisible();

  // Cancelling asks for confirmation first.
  await booking.getByRole('button', { name: /cancel booking/i }).click();
  await booking.getByRole('button', { name: /yes, cancel/i }).click();
  await expect(booking.getByText('Cancelled')).toBeVisible();
});

test('unknown pages show a not-found page', async ({ page }) => {
  await page.goto('/definitely-not-a-page');
  await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();
});

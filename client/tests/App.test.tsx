import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import * as authApi from '../src/features/auth/auth.api';
import * as bookingsApi from '../src/features/bookings/bookings.api';
import * as eventsApi from '../src/features/events/events.api';
import { logInThroughForm } from './helpers/logInThroughForm';

vi.mock('../src/features/auth/auth.api');
vi.mock('../src/features/bookings/bookings.api');
vi.mock('../src/features/events/events.api');

describe('App routing', () => {
  beforeEach(() => {
    vi.mocked(authApi.refresh).mockRejectedValue(new Error('no refresh cookie'));
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
  });

  it('renders MyBookings at /my-bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    window.history.pushState({}, '', '/my-bookings');

    render(<App />);
    await logInThroughForm(user);

    expect(await screen.findByText(/loading bookings/i)).toBeInTheDocument();
  });

  it('renders AdminEvents at /admin', async () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    window.history.pushState({}, '', '/admin');

    render(<App />);
    await logInThroughForm(user);

    expect(await screen.findByText(/loading events/i)).toBeInTheDocument();
  });

  it('returns to the home page when logging out from a protected page', async () => {
    vi.mocked(authApi.logout).mockResolvedValue(undefined);
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    window.history.pushState({}, '', '/my-bookings');

    render(<App />);
    await logInThroughForm(user);
    await screen.findByText(/loading bookings/i);
    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(await screen.findByRole('heading', { level: 1, name: /discover/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

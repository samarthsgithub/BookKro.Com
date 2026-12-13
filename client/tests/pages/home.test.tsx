import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import * as authApi from '../../src/features/auth/auth.api';
import * as eventsApi from '../../src/features/events/events.api';
import { logInThroughForm } from '../helpers/logInThroughForm';

vi.mock('../../src/features/auth/auth.api');
vi.mock('../../src/features/events/events.api');

describe('App', () => {
  it('renders the landing page at /', () => {
    window.history.pushState({}, '', '/');

    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /discover/i })).toBeInTheDocument();
  });

  it.each(['/events', '/my-bookings', '/admin'])(
    'sends a logged-out visitor at %s to the login form',
    async (path) => {
      vi.mocked(authApi.refresh).mockRejectedValue(new Error('no refresh cookie'));
      window.history.pushState({}, '', path);

      render(<App />);

      expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
      expect(window.location.pathname).toBe('/login');
    },
  );

  it('keeps a returning visitor on /events after a reload when their session can be restored', async () => {
    vi.mocked(authApi.refresh).mockResolvedValue({ accessToken: 'restored-token' });
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', '/events');

    render(<App />);

    expect(await screen.findByText(/loading events/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/events');
  });

  it('renders the event list at /events after logging in', async () => {
    vi.mocked(authApi.refresh).mockRejectedValue(new Error('no refresh cookie'));
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    window.history.pushState({}, '', '/events');

    render(<App />);
    await logInThroughForm(user);

    expect(await screen.findByText(/loading events/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/events');
  });

  it.each(['/login', '/register'])('sends an already logged-in visitor at %s to the events page', async (path) => {
    vi.mocked(authApi.refresh).mockResolvedValue({ accessToken: 'restored-token' });
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', path);

    render(<App />);

    expect(await screen.findByText(/loading events/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/events');
  });
});

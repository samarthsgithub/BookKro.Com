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
    (path) => {
      window.history.pushState({}, '', path);

      render(<App />);

      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
      expect(window.location.pathname).toBe('/login');
    },
  );

  it('renders the event list at /events after logging in', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    const user = userEvent.setup();
    window.history.pushState({}, '', '/events');

    render(<App />);
    await logInThroughForm(user);

    expect(await screen.findByText(/loading events/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/events');
  });
});

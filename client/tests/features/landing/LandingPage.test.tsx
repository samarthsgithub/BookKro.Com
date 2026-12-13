import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useAuth } from '../../../src/features/auth/AuthContext';
import * as eventsApi from '../../../src/features/events/events.api';
import LandingPage from '../../../src/features/landing/LandingPage';

vi.mock('../../../src/features/auth/AuthContext');
vi.mock('../../../src/features/events/events.api');

function mockAuth(accessToken: string | null) {
  vi.mocked(useAuth).mockReturnValue({ accessToken, isAdmin: false, isRestoring: false, login: vi.fn(), logout: vi.fn() });
}

describe('LandingPage', () => {
  it('shows a sign-in prompt and does not fetch events when logged out', () => {
    mockAuth(null);

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/login');
    expect(eventsApi.listEvents).not.toHaveBeenCalled();
  });

  it('links each category tile to the event list filtered by that category', () => {
    mockAuth(null);

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /comedy/i })).toHaveAttribute('href', '/events?category=Comedy');
    expect(screen.getByRole('link', { name: /music/i })).toHaveAttribute('href', '/events?category=Music');
  });

  it('shows recommended events from the API when logged in', async () => {
    mockAuth('token');
    vi.mocked(eventsApi.listEvents).mockResolvedValue({
      events: [
        {
          id: '1',
          eventCode: 'EVT1',
          name: 'Jazz Night',
          venue: 'Blue Note',
          category: 'Music',
          dateTime: '2027-06-01T20:00:00.000Z',
          priceCents: 2500,
          seatsAvailable: 100,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: /recommended events/i })).toBeInTheDocument();
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /sign in/i })).not.toBeInTheDocument();
  });

  it('shows a loading state while recommended events are loading', () => {
    mockAuth('token');
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });

  it('shows an empty state when there are no upcoming events', async () => {
    mockAuth('token');
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
  });

  it('shows the server error message when recommended events fail to load', async () => {
    mockAuth('token');
    vi.mocked(eventsApi.listEvents).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });

    render(<LandingPage />, { wrapper: MemoryRouter });

    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong on our end/i);
  });
});

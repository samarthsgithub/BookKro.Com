import { render, screen } from '@testing-library/react';
import App from '../src/App';
import * as bookingsApi from '../src/features/bookings/bookings.api';
import * as eventsApi from '../src/features/events/events.api';

vi.mock('../src/features/bookings/bookings.api');
vi.mock('../src/features/events/events.api');

describe('App routing', () => {
  it('renders MyBookings at /my-bookings', () => {
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', '/my-bookings');

    render(<App />);

    expect(screen.getByText(/loading bookings/i)).toBeInTheDocument();
  });

  it('renders AdminEvents at /admin', () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', '/admin');

    render(<App />);

    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });
});

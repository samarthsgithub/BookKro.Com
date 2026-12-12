import { render, screen } from '@testing-library/react';
import App from '../src/App';
import * as bookingsApi from '../src/features/bookings/bookings.api';

vi.mock('../src/features/bookings/bookings.api');

describe('App routing', () => {
  it('renders MyBookings at /my-bookings', () => {
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', '/my-bookings');

    render(<App />);

    expect(screen.getByText(/loading bookings/i)).toBeInTheDocument();
  });
});

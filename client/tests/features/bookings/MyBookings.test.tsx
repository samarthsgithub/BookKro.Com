import { render, screen } from '@testing-library/react';
import MyBookings from '../../../src/features/bookings/MyBookings';
import * as bookingsApi from '../../../src/features/bookings/bookings.api';

vi.mock('../../../src/features/bookings/bookings.api');

describe('MyBookings', () => {
  it('shows a loading state while bookings are being fetched', () => {
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));

    render(<MyBookings />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders each booking once loaded', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue({
      bookings: [
        {
          id: 'b1',
          eventId: 'e1',
          ticketCount: 2,
          totalPriceCents: 5000,
          status: 'CONFIRMED',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    render(<MyBookings />);

    expect(await screen.findByText(/e1/i)).toBeInTheDocument();
    expect(screen.getByText(/2/)).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it('shows an empty state when there are no bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue({ bookings: [] });

    render(<MyBookings />);

    expect(await screen.findByText(/no bookings/i)).toBeInTheDocument();
  });

  it('shows the server error message when the request fails', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });

    render(<MyBookings />);

    expect(await screen.findByText(/something went wrong on our end/i)).toBeInTheDocument();
  });
});

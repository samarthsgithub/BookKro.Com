import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MyBookings from '../../../src/features/bookings/MyBookings';
import * as bookingsApi from '../../../src/features/bookings/bookings.api';
import type { Booking } from '../../../src/features/bookings/bookings.api';

vi.mock('../../../src/features/bookings/bookings.api');

function makeBooking(id: string, name: string, dateTime: string, status = 'CONFIRMED'): Booking {
  return {
    id,
    eventId: `e-${id}`,
    ticketCount: 2,
    totalPriceCents: 5000,
    status,
    createdAt: '2026-01-01T00:00:00.000Z',
    event: { id: `e-${id}`, eventCode: `EVT-${id}`, name, venue: 'Arena', category: 'Music', dateTime },
  };
}

function renderMyBookings() {
  return render(<MyBookings />, { wrapper: MemoryRouter });
}

describe('MyBookings', () => {
  it('shows a loading state while bookings are being fetched', () => {
    vi.mocked(bookingsApi.listMyBookings).mockImplementation(() => new Promise(() => {}));

    renderMyBookings();

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders each booking once loaded', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue({
      bookings: [makeBooking('b1', 'Jazz Night', '2099-06-01T14:30:00.000Z')],
    });

    renderMyBookings();

    expect(await screen.findByRole('heading', { name: 'Jazz Night' })).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it('separates upcoming bookings from past and cancelled ones', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue({
      bookings: [
        makeBooking('b1', 'Future Gig', '2099-06-01T14:30:00.000Z'),
        makeBooking('b2', 'Old Gig', '2020-06-01T14:30:00.000Z'),
        makeBooking('b3', 'Dropped Gig', '2099-07-01T14:30:00.000Z', 'CANCELLED'),
      ],
    });

    renderMyBookings();

    const upcoming = await screen.findByRole('region', { name: /upcoming/i });
    const past = screen.getByRole('region', { name: /past & cancelled/i });
    expect(within(upcoming).getByText('Future Gig')).toBeInTheDocument();
    expect(within(past).getByText('Old Gig')).toBeInTheDocument();
    expect(within(past).getByText('Dropped Gig')).toBeInTheDocument();
  });

  it('shows an empty state with a way to browse events when there are no bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue({ bookings: [] });

    renderMyBookings();

    expect(await screen.findByText(/no bookings/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse events/i })).toHaveAttribute('href', '/events');
  });

  it('shows the server error message when the request fails', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });

    renderMyBookings();

    expect(await screen.findByText(/something went wrong on our end/i)).toBeInTheDocument();
  });
});

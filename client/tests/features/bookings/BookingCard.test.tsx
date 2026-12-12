import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingCard from '../../../src/features/bookings/BookingCard';
import * as bookingsApi from '../../../src/features/bookings/bookings.api';
import type { Booking } from '../../../src/features/bookings/bookings.api';

vi.mock('../../../src/features/bookings/bookings.api');

const baseBooking: Booking = {
  id: 'b1',
  eventId: 'e1',
  ticketCount: 2,
  totalPriceCents: 5000,
  status: 'CONFIRMED',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('BookingCard', () => {
  it('renders an enabled Cancel button for a confirmed booking', () => {
    render(<BookingCard booking={baseBooking} />);

    expect(screen.getByRole('button', { name: /cancel/i })).toBeEnabled();
  });

  it('disables the Cancel button for an already-cancelled booking', () => {
    render(<BookingCard booking={{ ...baseBooking, status: 'CANCELLED' }} />);

    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled();
  });

  it('cancels the booking and updates the status in place', async () => {
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({ ...baseBooking, status: 'CANCELLED' });
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith('b1');
    expect(await screen.findByText(/cancelled/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled();
  });

  it('shows the server error message when cancelling fails', async () => {
    vi.mocked(bookingsApi.cancelBooking).mockRejectedValue({
      response: { data: { error: { code: 'EVENT_ALREADY_STARTED', message: 'This event has already started.' } } },
    });
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(await screen.findByText(/this event has already started/i)).toBeInTheDocument();
  });

  it('disables the Cancel button and shows a loading state while cancelling', async () => {
    let resolveCancel!: (value: Booking) => void;
    vi.mocked(bookingsApi.cancelBooking).mockImplementation(
      () => new Promise((resolve) => { resolveCancel = resolve; }),
    );
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(screen.getByRole('button', { name: /cancelling/i })).toBeDisabled();

    resolveCancel({ ...baseBooking, status: 'CANCELLED' });
    expect(await screen.findByText(/cancelled/i)).toBeInTheDocument();
  });
});

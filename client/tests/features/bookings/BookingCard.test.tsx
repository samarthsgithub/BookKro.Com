import { render, screen } from '@testing-library/react';
import BookingCard from '../../../src/features/bookings/BookingCard';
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
});
